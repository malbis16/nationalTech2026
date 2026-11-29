import { addDays } from "../dates";
import { buildPlan, PLAN_DAYS, type Plan } from "../planner";
import { PRIORITY, rankPlots, type Ranking } from "../priority";
import { harvestCapacity } from "../scenario";
import { isStale, RAIN_ALERT, rainLevel } from "../weather";
import type { AssistantRequest } from "./request";

export type CapacityStatus = "sufficient" | "insufficient" | "unknown";

/** Lo que las reglas afirman; la respuesta de la IA debe coincidir. */
export interface Facts {
  canSchedule: Record<string, boolean>;
  canUse: Record<string, boolean>;
  capacity: Record<"machinery" | "transport" | "reception", CapacityStatus>;
  conflictTypes: string[];
}

export interface AssistantContext {
  ranking: Ranking;
  plan: Plan;
  facts: Facts;
  /** Lo único que recibe el modelo, además de las instrucciones y la pregunta. */
  data: object;
}

function capacityFacts(plan: Plan, request: AssistantRequest): Facts["capacity"] {
  const { scenario } = request;
  const has = (type: string) => plan.conflicts.some((c) => c.type === type);
  const enabled = scenario.plots.filter((plot) => plot.status === "enabled");
  const yieldsKnown = enabled.every((p) => p.estimatedYieldTPerHa !== null);

  const tonnes = (
    limit: number | null,
    deficit: "transport_deficit" | "reception_deficit",
  ): CapacityStatus => {
    if (has(deficit)) return "insufficient";
    // Sin capacidad declarada o sin rendimientos, no se puede afirmar que alcance.
    return limit !== null && yieldsKnown ? "sufficient" : "unknown";
  };

  return {
    machinery: has("machinery_deficit") ? "insufficient" : "sufficient",
    transport: tonnes(scenario.logistics.transportTPerDay, "transport_deficit"),
    reception: tonnes(
      scenario.logistics.millReceptionTPerDay,
      "reception_deficit",
    ),
  };
}

export function buildContext(
  request: AssistantRequest,
  nowMs: number,
): AssistantContext {
  const { scenario, forecasts, today } = request;
  const ranking = rankPlots(scenario, forecasts, today);
  const plan = buildPlan(scenario, ranking.ranked, forecasts, today);

  const facts: Facts = {
    canSchedule: Object.fromEntries(
      scenario.plots.map((p) => [p.id, p.status === "enabled"]),
    ),
    canUse: Object.fromEntries(
      scenario.machines.map((m) => [m.id, m.status === "available"]),
    ),
    capacity: capacityFacts(plan, request),
    conflictTypes: [...new Set(plan.conflicts.map((c) => c.type))],
  };

  const data = {
    today,
    planDates: Array.from({ length: PLAN_DAYS }, (_, i) => addDays(today, i)),
    rules: {
      priorityWeights: PRIORITY.weights,
      rainWindowDays: PRIORITY.rainWindowDays,
      rainCapMm: PRIORITY.rainCapMm,
      waitCapDays: PRIORITY.waitCapDays,
      rainAlert: RAIN_ALERT,
    },
    plots: scenario.plots.map((plot) => {
      const position = ranking.ranked.findIndex((r) => r.plot.id === plot.id);
      const ranked = ranking.ranked[position];
      const forecast = forecasts[plot.id] ?? null;
      return {
        id: plot.id,
        status: plot.status,
        canSchedule: facts.canSchedule[plot.id],
        areaHa: plot.areaHa,
        enabledSince: plot.enabledSince,
        estimatedYieldTPerHa: plot.estimatedYieldTPerHa,
        caneAgeMonths: plot.caneAgeMonths,
        brixDegrees: plot.brixDegrees,
        dataOrigin: plot.origin,
        priority: ranked
          ? {
              position: position + 1,
              score: ranked.score,
              rainExpectedMm: round2(ranked.factors.rain.value),
              rainPoints: ranked.factors.rain.points,
              waitDays: ranked.factors.wait.value,
              waitPoints: ranked.factors.wait.points,
              fitsInOneWorkdayPct: round2(
                (ranked.factors.fit.value ?? 0) * 100,
              ),
              fitPoints: ranked.factors.fit.points,
              missingData: ranked.missing,
            }
          : null,
        forecast: ranked
          ? forecast && {
              source: forecast.source,
              outdated: isStale(forecast, nowMs),
              days: forecast.days
                .filter((day) => day.date >= today)
                .map((day) => ({
                  date: day.date,
                  rainMm: day.precipitationMm,
                  probabilityPct: day.precipitationProbabilityPct,
                  alert: rainLevel(day),
                })),
            }
          : "not_applicable",
      };
    }),
    machines: scenario.machines.map((machine) => ({
      id: machine.id,
      status: machine.status,
      canUse: facts.canUse[machine.id],
      capacityHaPerDay: machine.capacityHaPerDay,
      dataOrigin: machine.origin,
    })),
    logistics: {
      transportTPerDay: scenario.logistics.transportTPerDay,
      millReceptionTPerDay: scenario.logistics.millReceptionTPerDay,
      dataOrigin: scenario.logistics.origin,
    },
    capacityForOneWorkday: {
      ...harvestCapacity(scenario),
      status: facts.capacity,
    },
    plan: {
      workdays: plan.days.length,
      totalPlannedHa: round2(plan.days.reduce((sum, d) => sum + d.totalHa, 0)),
      days: plan.days,
      pending: plan.pending,
    },
    conflicts: plan.conflicts,
  };

  return { ranking, plan, facts, data };
}

function round2(value: number | null): number | null {
  return value === null ? null : Math.round(value * 100) / 100;
}
