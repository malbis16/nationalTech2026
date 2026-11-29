import { addDays } from "./dates";
import type { Machine, MachineStatus, Plot, Scenario } from "./models";
import type { ForecastsByPlot, RankedPlot } from "./priority";
import { harvestCapacity } from "./scenario";
import { rainLevel } from "./weather";

/**
 * Planificador determinista. Recorre las jornadas y, en orden de prioridad, reparte cada cosechadora
 * disponible hasta agotar su capacidad, la superficie o las toneladas que admiten transporte e
 * ingenio. Supuestos: jornadas completas, sin tiempo de traslado entre parcelas y la caña se
 * transporta y recibe el mismo día. La lluvia se advierte, no bloquea.
 */
export const PLAN_DAYS = 7;

/** Evita asignaciones insignificantes y errores de redondeo. */
const MIN_HA = 0.01;

export type LimitName = "transport" | "reception";

export interface Assignment {
  plotId: string;
  machineId: string;
  ha: number;
  /** null cuando la parcela no tiene rendimiento declarado. */
  tonnes: number | null;
}

export interface PlanDay {
  date: string;
  assignments: Assignment[];
  totalHa: number;
  /** Suma de toneladas conocidas; es parcial si hay parcelas sin rendimiento. */
  knownTonnes: number;
  hasUnknownTonnes: boolean;
  /** Límite que frenó la jornada, si lo hubo. */
  limitedBy: LimitName[];
}

export type Conflict =
  | { type: "no_machines" }
  | {
      type: "machinery_deficit";
      enabledHa: number;
      availableHa: number;
      deficitHa: number;
    }
  | {
      type: "transport_deficit" | "reception_deficit";
      potentialT: number;
      limitT: number;
      deficitT: number;
      /** Faltan rendimientos: el potencial real puede ser mayor. */
      partial: boolean;
    }
  | { type: "transport_not_declared" | "reception_not_declared" }
  | { type: "machine_out"; machineId: string; status: MachineStatus }
  | { type: "yield_missing"; plotId: string }
  | { type: "rain_alert" | "weather_unknown"; plotId: string; dates: string[] }
  | { type: "pending_area"; plotId: string; ha: number };

export interface Plan {
  days: PlanDay[];
  pending: { plotId: string; ha: number }[];
  conflicts: Conflict[];
}

interface Remaining {
  plot: Plot;
  ha: number;
}

const clean = (value: number) => Math.round(value * 1e6) / 1e6;
/** Hacia abajo, para no superar nunca un límite de toneladas. */
const floor2 = (value: number) => Math.floor((value + 1e-9) * 100) / 100;

function allocateDay(
  queue: Remaining[],
  machines: Machine[],
  limitT: number | null,
): { assignments: Assignment[]; limited: boolean } {
  const assignments: Assignment[] = [];
  let tonnesLeft = limitT;
  let limited = false;
  const capacity = new Map(machines.map((m) => [m.id, m.capacityHaPerDay]));

  for (const item of queue) {
    const yieldT = item.plot.estimatedYieldTPerHa;
    for (const machine of machines) {
      const machineLeft = capacity.get(machine.id)!;
      const wanted = Math.min(machineLeft, item.ha);
      if (wanted < MIN_HA) continue;

      let ha = wanted;
      if (tonnesLeft !== null) {
        // Sin rendimiento no se puede comparar, salvo que no haya ninguna capacidad.
        const allowed =
          yieldT !== null
            ? tonnesLeft / yieldT
            : limitT === 0
              ? 0
              : Infinity;
        if (allowed < wanted - 1e-9) {
          ha = floor2(allowed);
          limited = true;
        }
      }
      if (ha < MIN_HA) continue;

      const tonnes = yieldT === null ? null : clean(ha * yieldT);
      assignments.push({
        plotId: item.plot.id,
        machineId: machine.id,
        ha: clean(ha),
        tonnes,
      });
      capacity.set(machine.id, clean(machineLeft - ha));
      item.ha = clean(item.ha - ha);
      if (tonnesLeft !== null && tonnes !== null) {
        tonnesLeft = Math.max(0, clean(tonnesLeft - tonnes));
      }
    }
  }
  return { assignments, limited };
}

function sumTonnes(assignments: Assignment[]): number {
  return clean(assignments.reduce((sum, a) => sum + (a.tonnes ?? 0), 0));
}

export function buildPlan(
  scenario: Scenario,
  ranked: RankedPlot[],
  forecasts: ForecastsByPlot,
  startDate: string,
  /** Días en los que no se trabaja (escenarios alternativos). */
  skipDates: readonly string[] = [],
): Plan {
  const { transportTPerDay, millReceptionTPerDay } = scenario.logistics;
  const limits: [LimitName, number][] = [];
  if (transportTPerDay !== null) limits.push(["transport", transportTPerDay]);
  if (millReceptionTPerDay !== null) {
    limits.push(["reception", millReceptionTPerDay]);
  }
  const limitT = limits.length
    ? Math.min(...limits.map(([, value]) => value))
    : null;

  const machines = scenario.machines
    .filter((machine) => machine.status === "available")
    .sort(
      (a, b) =>
        b.capacityHaPerDay - a.capacityHaPerDay || a.id.localeCompare(b.id),
    );

  const newQueue = (): Remaining[] =>
    // Segunda barrera: aunque el orden recibido fuera incorrecto, solo entran las habilitadas.
    ranked
      .filter(({ plot }) => plot.status === "enabled")
      .map(({ plot }) => ({ plot, ha: plot.areaHa }));

  const queue = newQueue();
  const days: PlanDay[] = [];
  for (let offset = 0; offset < PLAN_DAYS; offset++) {
    if (skipDates.includes(addDays(startDate, offset))) continue;
    const { assignments, limited } = allocateDay(queue, machines, limitT);
    if (assignments.length === 0) break;
    days.push({
      date: addDays(startDate, offset),
      assignments,
      totalHa: clean(assignments.reduce((sum, a) => sum + a.ha, 0)),
      knownTonnes: sumTonnes(assignments),
      hasUnknownTonnes: assignments.some((a) => a.tonnes === null),
      limitedBy: limited
        ? limits.filter(([, value]) => value === limitT).map(([name]) => name)
        : [],
    });
  }

  const pending = queue
    .filter((item) => item.ha >= MIN_HA)
    .map((item) => ({ plotId: item.plot.id, ha: item.ha }));

  // Lo que podrían cortar las cosechadoras en la primera jornada si no hubiera límites de toneladas.
  const unlimited = allocateDay(newQueue(), machines, null).assignments;

  return {
    days,
    pending,
    conflicts: findConflicts(
      scenario,
      ranked,
      forecasts,
      days,
      pending,
      unlimited,
    ),
  };
}

function findConflicts(
  scenario: Scenario,
  ranked: RankedPlot[],
  forecasts: ForecastsByPlot,
  days: PlanDay[],
  pending: Plan["pending"],
  unlimited: Assignment[],
): Conflict[] {
  const conflicts: Conflict[] = [];
  const { availableHaPerDay, enabledHa, deficitHa } = harvestCapacity(scenario);
  if (enabledHa === 0) return conflicts;

  if (availableHaPerDay === 0) conflicts.push({ type: "no_machines" });
  if (deficitHa > 0) {
    conflicts.push({
      type: "machinery_deficit",
      enabledHa,
      availableHa: availableHaPerDay,
      deficitHa: clean(deficitHa),
    });
  }

  const potentialT = sumTonnes(unlimited);
  const partial = unlimited.some((a) => a.tonnes === null);
  const { transportTPerDay, millReceptionTPerDay } = scenario.logistics;
  for (const [name, limitT] of [
    ["transport", transportTPerDay],
    ["reception", millReceptionTPerDay],
  ] as const) {
    if (limitT === null) {
      conflicts.push({ type: `${name}_not_declared` });
    } else if (potentialT > limitT || (limitT === 0 && unlimited.length > 0)) {
      conflicts.push({
        type: `${name}_deficit`,
        potentialT,
        limitT,
        deficitT: clean(potentialT - limitT),
        partial,
      });
    }
  }

  for (const machine of scenario.machines) {
    if (machine.status !== "available") {
      conflicts.push({
        type: "machine_out",
        machineId: machine.id,
        status: machine.status,
      });
    }
  }

  for (const { plot } of ranked) {
    if (plot.estimatedYieldTPerHa === null) {
      conflicts.push({ type: "yield_missing", plotId: plot.id });
    }
    const levels = days
      .filter((day) => day.assignments.some((a) => a.plotId === plot.id))
      .map(({ date }) => {
        const weather = forecasts[plot.id]?.days.find((d) => d.date === date);
        return { date, level: weather ? rainLevel(weather) : "unknown" };
      });
    for (const [type, level] of [
      ["rain_alert", "alert"],
      ["weather_unknown", "unknown"],
    ] as const) {
      const dates = levels.filter((l) => l.level === level).map((l) => l.date);
      if (dates.length > 0) conflicts.push({ type, plotId: plot.id, dates });
    }
  }

  for (const { plotId, ha } of pending) {
    conflicts.push({ type: "pending_area", plotId, ha });
  }
  return conflicts;
}
