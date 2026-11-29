import { describe, expect, it } from "vitest";
import type { Analysis } from "./assistant/response";
import { compareModes } from "./comparison";
import { createDemoForecast, createDemoScenario } from "./demoScenario";
import type { Scenario } from "./models";
import { buildPlan } from "./planner";
import { rankPlots } from "./priority";

const TODAY = "2026-11-29";
const demo = createDemoScenario(TODAY);
const forecast = createDemoForecast(TODAY);

function modeA(scenario: Scenario, withForecast = true) {
  const forecasts = Object.fromEntries(
    scenario.plots.map((p) => [p.id, withForecast ? forecast : null]),
  );
  const ranking = rankPlots(scenario, forecasts, TODAY);
  const plan = buildPlan(scenario, ranking.ranked, forecasts, TODAY);
  return [ranking, plan] as const;
}

function analysisFor(topId: string): Analysis {
  return {
    inScope: true,
    answer: null,
    summary: "x",
    priorities: [{ plotId: topId, explanation: "prioridad" }],
    conflicts: [{ type: "transport_deficit", explanation: "transporte" }],
    alternatives: [],
    uncertainties: ["incertidumbre"],
    plotAssessments: [],
    machineAssessments: [],
    capacity: { machinery: "unknown", transport: "unknown", reception: "unknown" },
  };
}

describe("comparación de modos", () => {
  it("sin análisis muestra solo el modo A y los casos presentes", () => {
    const result = compareModes(...modeA(demo), null);
    expect(result.rows.map((r) => r.id)).toEqual([
      "priority",
      "machinery",
      "transport",
      "reception",
      "rain",
    ]);
    expect(result.absent).toEqual(["availability", "missing_data"]);
    expect(result.rows.every((r) => r.aiTexts.length === 0)).toBe(true);
    expect(result.explainedTypes).toBe(0);
  });

  it("coloca cada explicación en su caso y no exagera la cobertura", () => {
    const [ranking, plan] = modeA(demo);
    const result = compareModes(
      ranking,
      plan,
      analysisFor(ranking.ranked[0].plot.id),
    );
    const texts = Object.fromEntries(result.rows.map((r) => [r.id, r.aiTexts]));
    expect(texts).toMatchObject({
      priority: ["prioridad"],
      transport: ["transporte"],
      reception: [],
      missing_data: ["incertidumbre"],
    });
    expect(result.conflictTypes).toBe(4);
    expect(result.explainedTypes).toBe(1);
  });

  it("detecta equipo fuera de servicio y datos incompletos", () => {
    const scenario: Scenario = {
      ...demo,
      machines: demo.machines.map((m, i) =>
        i === 0 ? { ...m, status: "maintenance" } : m,
      ),
      logistics: { ...demo.logistics, transportTPerDay: null },
    };
    const { rows } = compareModes(...modeA(scenario, false), null);
    const row = (id: string) => rows.find((r) => r.id === id);
    expect(row("availability")?.conflicts).toHaveLength(1);
    expect(row("missing_data")?.missing).toHaveLength(2);
    expect(row("missing_data")?.conflicts.map((c) => c.type)).toContain(
      "transport_not_declared",
    );
  });

  it("sin parcelas habilitadas no inventa filas", () => {
    const scenario: Scenario = {
      ...demo,
      plots: demo.plots.map((p) => ({ ...p, status: "follow_up" })),
    };
    expect(compareModes(...modeA(scenario), null).rows[0]?.id).not.toBe(
      "priority",
    );
  });
});
