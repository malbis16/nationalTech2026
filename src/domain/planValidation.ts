import type { Scenario } from "./models";

/**
 * Comprueba un plan contra las restricciones críticas sin reutilizar el planificador, para poder
 * revisar cualquier propuesta, también las que provengan de la IA.
 */
export interface ProposedDay {
  date: string;
  assignments: { plotId: string; machineId: string; ha: number }[];
}

export type ViolationType =
  | "unknown_plot"
  | "plot_not_enabled"
  | "area_exceeded"
  | "unknown_machine"
  | "machine_unavailable"
  | "machine_capacity_exceeded"
  | "transport_exceeded"
  | "reception_exceeded"
  | "invalid_ha"
  | "duplicate_date";

export interface Violation {
  type: ViolationType;
  /** Parcela, cosechadora o fecha que incumple. */
  subject: string;
}

const TOLERANCE = 1e-6;

export function validatePlan(
  days: ProposedDay[],
  scenario: Scenario,
): Violation[] {
  const violations: Violation[] = [];
  const add = (type: ViolationType, subject: string) => {
    if (!violations.some((v) => v.type === type && v.subject === subject)) {
      violations.push({ type, subject });
    }
  };
  const plots = new Map(scenario.plots.map((p) => [p.id, p]));
  const machines = new Map(scenario.machines.map((m) => [m.id, m]));
  const { transportTPerDay, millReceptionTPerDay } = scenario.logistics;
  const haByPlot = new Map<string, number>();
  const dates = new Set<string>();

  for (const day of days) {
    if (dates.has(day.date)) add("duplicate_date", day.date);
    dates.add(day.date);

    const haByMachine = new Map<string, number>();
    let tonnes = 0;
    let anyHa = false;

    for (const { plotId, machineId, ha } of day.assignments) {
      // También descarta NaN e infinitos.
      if (!(ha > 0 && Number.isFinite(ha))) {
        add("invalid_ha", plotId);
        continue;
      }
      anyHa = true;

      const plot = plots.get(plotId);
      if (!plot) add("unknown_plot", plotId);
      else {
        if (plot.status !== "enabled") add("plot_not_enabled", plotId);
        const total = (haByPlot.get(plotId) ?? 0) + ha;
        haByPlot.set(plotId, total);
        if (total > plot.areaHa + TOLERANCE) add("area_exceeded", plotId);
        tonnes += ha * (plot.estimatedYieldTPerHa ?? 0);
      }

      const machine = machines.get(machineId);
      if (!machine) add("unknown_machine", machineId);
      else {
        if (machine.status !== "available") add("machine_unavailable", machineId);
        const total = (haByMachine.get(machineId) ?? 0) + ha;
        haByMachine.set(machineId, total);
        if (total > machine.capacityHaPerDay + TOLERANCE) {
          add("machine_capacity_exceeded", machineId);
        }
      }
    }

    for (const [type, limit] of [
      ["transport_exceeded", transportTPerDay],
      ["reception_exceeded", millReceptionTPerDay],
    ] as const) {
      if (limit === null) continue;
      // Con capacidad 0 no cabe nada, aunque no se conozca el rendimiento.
      if (tonnes > limit + TOLERANCE || (limit === 0 && anyHa)) {
        add(type, day.date);
      }
    }
  }
  return violations;
}
