import { addDays } from "../dates";
import type { Scenario } from "../models";
import { buildPlan, PLAN_DAYS, type Plan } from "../planner";
import { validatePlan } from "../planValidation";
import type { RankedPlot } from "../priority";
import type { AssistantRequest } from "./request";
import type { Analysis, Change } from "./response";

const MAX_TONNES = 100_000;

export interface AlternativeMetrics {
  workdays: number;
  lastDate: string | null;
  plannedHa: number;
  pendingHa: number;
  /** Parcela-día programados con alerta de lluvia. */
  rainAlertDays: number;
}

export interface Alternative {
  title: string;
  rationale: string;
  changes: Change[];
  /** Supone recursos distintos de los registrados. */
  hypothetical: boolean;
  plan: Plan;
  metrics: AlternativeMetrics;
}

interface AppliedChanges {
  scenario: Scenario;
  ranked: RankedPlot[];
  skipDates: string[];
  hypothetical: boolean;
}

/** Aplica los cambios sobre una copia; null si alguno no está permitido. */
export function applyChanges(
  changes: Change[],
  scenario: Scenario,
  ranked: RankedPlot[],
  today: string,
): AppliedChanges | null {
  const result: AppliedChanges = {
    scenario,
    ranked,
    skipDates: [],
    hypothetical: false,
  };
  const lastDate = addDays(today, PLAN_DAYS - 1);

  for (const change of changes) {
    switch (change.type) {
      case "plot_order": {
        const ids = change.plotIds ?? [];
        const chosen = ids.map((id) => ranked.find((r) => r.plot.id === id));
        // `ranked` solo contiene habilitadas: una parcela en seguimiento invalida la propuesta.
        if (
          ids.length === 0 ||
          new Set(ids).size !== ids.length ||
          chosen.some((item) => !item)
        ) {
          return null;
        }
        result.ranked = [
          ...(chosen as RankedPlot[]),
          ...ranked.filter((r) => !ids.includes(r.plot.id)),
        ];
        break;
      }
      case "skip_dates": {
        const dates = change.dates ?? [];
        if (
          dates.length === 0 ||
          dates.some(
            (d) => !/^\d{4}-\d{2}-\d{2}$/.test(d) || d < today || d > lastDate,
          )
        ) {
          return null;
        }
        result.skipDates = [...result.skipDates, ...dates];
        break;
      }
      case "machine_unavailable": {
        const machine = result.scenario.machines.find(
          (m) => m.id === change.machineId,
        );
        if (machine?.status !== "available") return null;
        result.scenario = {
          ...result.scenario,
          machines: result.scenario.machines.map((m) =>
            m === machine ? { ...m, status: "unavailable" } : m,
          ),
        };
        result.hypothetical = true;
        break;
      }
      case "transport_t_per_day":
      case "reception_t_per_day": {
        const tonnes = change.tonnesPerDay;
        if (tonnes === null || !(tonnes >= 0 && tonnes <= MAX_TONNES)) {
          return null;
        }
        const field =
          change.type === "transport_t_per_day"
            ? "transportTPerDay"
            : "millReceptionTPerDay";
        result.scenario = {
          ...result.scenario,
          logistics: { ...result.scenario.logistics, [field]: tonnes },
        };
        result.hypothetical = true;
        break;
      }
    }
  }
  return result;
}

export function planMetrics(plan: Plan): AlternativeMetrics {
  const sum = (values: number[]) =>
    Math.round(values.reduce((total, v) => total + v, 0) * 100) / 100;
  return {
    workdays: plan.days.length,
    lastDate: plan.days.at(-1)?.date ?? null,
    plannedHa: sum(plan.days.map((d) => d.totalHa)),
    pendingHa: sum(plan.pending.map((p) => p.ha)),
    rainAlertDays: sum(
      plan.conflicts.map((c) => (c.type === "rain_alert" ? c.dates.length : 0)),
    ),
  };
}

/** Recalcula cada alternativa con las reglas y descarta las que no se pueden permitir. */
export function computeAlternatives(
  proposals: Analysis["alternatives"],
  request: AssistantRequest,
  ranked: RankedPlot[],
): { alternatives: Alternative[]; dropped: number } {
  const alternatives: Alternative[] = [];
  for (const proposal of proposals) {
    const applied = applyChanges(
      proposal.changes,
      request.scenario,
      ranked,
      request.today,
    );
    if (!applied) continue;
    const plan = buildPlan(
      applied.scenario,
      applied.ranked,
      request.forecasts,
      request.today,
      applied.skipDates,
    );
    if (validatePlan(plan.days, applied.scenario).length > 0) continue;
    alternatives.push({
      ...proposal,
      hypothetical: applied.hypothetical,
      plan,
      metrics: planMetrics(plan),
    });
  }
  return { alternatives, dropped: proposals.length - alternatives.length };
}
