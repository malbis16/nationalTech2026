import { describe, expect, it } from "vitest";
import { createDemoForecast, createDemoScenario } from "./demoScenario";
import type { Forecast, Machine, Plot, Scenario } from "./models";
import { buildPlan, PLAN_DAYS, type Conflict } from "./planner";
import { validatePlan } from "./planValidation";
import { rankPlots, type ForecastsByPlot } from "./priority";
import { saveMachine, savePlot } from "./scenario";

const TODAY = "2026-11-29";
const demo = createDemoScenario(TODAY);
const [norte, centro, sur] = demo.plots;
const [machineA, machineB] = demo.machines;
const forecast = createDemoForecast(TODAY);
const forecasts: ForecastsByPlot = {
  [norte.id]: forecast,
  [centro.id]: forecast,
  [sur.id]: forecast,
};

const rank = (scenario: Scenario, f = forecasts) => rankPlots(scenario, f, TODAY);
const plan = (scenario: Scenario, f = forecasts) =>
  buildPlan(scenario, rank(scenario, f).ranked, f, TODAY);
const find = <T extends Conflict["type"]>(conflicts: Conflict[], type: T) =>
  conflicts.filter((c) => c.type === type);
const withLogistics = (
  transportTPerDay: number | null,
  millReceptionTPerDay: number | null,
): Scenario => ({
  ...demo,
  logistics: { ...demo.logistics, transportTPerDay, millReceptionTPerDay },
});

describe("prioridades", () => {
  it("calcula cada factor según la fórmula aprobada", () => {
    // Lluvia: 0×10 % + 0×20 % + 12×75 % = 9 mm → 9/30 × 50 = 15.
    const [first, second] = rank(demo).ranked;
    expect(first.plot.id).toBe(norte.id);
    expect(first.factors.rain).toEqual({ value: 9, max: 50, points: 15 });
    // Espera: 4/10 × 35 = 14. Cabe: 30/35 × 15 = 12,9.
    expect(first.factors.wait).toEqual({ value: 4, max: 35, points: 14 });
    expect(first.factors.fit.points).toBe(12.9);
    expect(first.score).toBe(41.9);

    // Centro: 15 + 1/10 × 35 + 15 = 33,5.
    expect(second.plot.id).toBe(centro.id);
    expect(second.score).toBe(33.5);
  });

  it("bloquea las parcelas no habilitadas, sin importar edad, °Brix o lluvia", () => {
    const scenario = savePlot(demo, {
      ...sur,
      caneAgeMonths: 24,
      brixDegrees: 25,
    });
    const { ranked, blocked } = rank(scenario);
    expect(ranked.map((r) => r.plot.id)).not.toContain(sur.id);
    expect(blocked.map((p) => p.id)).toEqual([sur.id]);
  });

  it("la edad y el °Brix no cambian el puntaje", () => {
    const changed = savePlot(demo, {
      ...norte,
      caneAgeMonths: null,
      brixDegrees: null,
    });
    expect(rank(changed).ranked[0].score).toBe(41.9);
  });

  it("un dato faltante suma 0 y se avisa", () => {
    const noRain: Forecast = {
      ...forecast,
      days: forecast.days.map((d, i) =>
        i === 1 ? { ...d, precipitationProbabilityPct: null } : d,
      ),
    };
    const scenario = savePlot(demo, { ...norte, enabledSince: null });
    const result = rank(scenario, { ...forecasts, [norte.id]: noRain });
    const item = result.ranked.find((r) => r.plot.id === norte.id)!;
    expect(item.missing).toEqual(["rain", "wait"]);
    expect(item.score).toBe(12.9);
  });

  it("sin pronóstico, o con uno que no cubre los 3 días, la lluvia es desconocida", () => {
    const short = { ...forecast, days: forecast.days.slice(0, 2) };
    for (const f of [null, short]) {
      const [item] = rank(demo, { [norte.id]: f }).ranked;
      expect(item.missing).toContain("rain");
    }
  });

  it("respeta los topes: el puntaje máximo es 100", () => {
    const storm: Forecast = {
      ...forecast,
      days: forecast.days.map((d) => ({
        ...d,
        precipitationMm: 500,
        precipitationProbabilityPct: 100,
      })),
    };
    const scenario = savePlot(demo, {
      ...norte,
      areaHa: 1,
      enabledSince: "2026-01-01",
    });
    const [item] = rank(scenario, { [norte.id]: storm }).ranked;
    expect(item.score).toBe(100);
  });

  it("desempata por tiempo de espera y luego por nombre, sin depender del orden", () => {
    const base: Plot = { ...norte, enabledSince: null };
    const plots = [
      { ...base, id: "z", name: "Beta" },
      { ...base, id: "y", name: "Alfa" },
    ];
    const order = (list: Plot[]) =>
      rank({ ...demo, plots: list }, {}).ranked.map((r) => r.plot.name);
    expect(order(plots)).toEqual(["Alfa", "Beta"]);
    expect(order([...plots].reverse())).toEqual(["Alfa", "Beta"]);
  });
});

describe("planificador con el escenario de demostración", () => {
  const result = plan(demo);

  it("el transporte, no las cosechadoras, limita la primera jornada", () => {
    const [day] = result.days;
    // 1200 t ÷ 55 t/ha = 21,81 ha (truncado), aunque las máquinas admiten 30.
    expect(day.totalHa).toBeCloseTo(21.81, 6);
    expect(day.knownTonnes).toBeLessThanOrEqual(1200);
    expect(day.limitedBy).toEqual(["transport"]);
  });

  it("completa las 55 ha en 3 jornadas, sin pendientes", () => {
    expect(result.days.map((d) => d.date)).toEqual([
      "2026-11-29",
      "2026-11-30",
      "2026-12-01",
    ]);
    const total = result.days.reduce((sum, d) => sum + d.totalHa, 0);
    expect(total).toBeCloseTo(55, 6);
    expect(result.pending).toEqual([]);
  });

  it("sin límites de toneladas tarda 2 jornadas", () => {
    expect(plan(withLogistics(null, null)).days).toHaveLength(2);
  });

  it("nunca programa la parcela en seguimiento", () => {
    const ids = result.days.flatMap((d) => d.assignments.map((a) => a.plotId));
    expect(ids).not.toContain(sur.id);
  });

  it("detecta los conflictos conocidos con sus cifras", () => {
    expect(find(result.conflicts, "machinery_deficit")).toEqual([
      {
        type: "machinery_deficit",
        enabledHa: 55,
        availableHa: 30,
        deficitHa: 25,
      },
    ]);
    // 30 ha de Norte × 55 t/ha = 1650 t.
    expect(find(result.conflicts, "transport_deficit")).toMatchObject([
      { potentialT: 1650, limitT: 1200, deficitT: 450, partial: false },
    ]);
    expect(find(result.conflicts, "reception_deficit")).toMatchObject([
      { potentialT: 1650, limitT: 1400, deficitT: 250 },
    ]);
  });

  it("advierte la lluvia solo en los días programados, sin bloquearlos", () => {
    expect(find(result.conflicts, "rain_alert")).toEqual([
      { type: "rain_alert", plotId: centro.id, dates: ["2026-12-01"] },
    ]);
  });
});

describe("planificador: casos límite", () => {
  it("no usa equipos fuera de servicio y lo informa", () => {
    const result = plan(saveMachine(demo, { ...machineA, status: "maintenance" }));
    const used = result.days.flatMap((d) => d.assignments.map((a) => a.machineId));
    expect(new Set(used)).toEqual(new Set([machineB.id]));
    expect(find(result.conflicts, "machine_out")).toEqual([
      { type: "machine_out", machineId: machineA.id, status: "maintenance" },
    ]);
  });

  it("sin equipos no hay jornadas y todo queda pendiente", () => {
    const result = plan({ ...demo, machines: [] });
    expect(result.days).toEqual([]);
    expect(result.pending.map((p) => p.ha)).toEqual([35, 20]);
    expect(find(result.conflicts, "no_machines")).toHaveLength(1);
  });

  it.each([
    ["transporte", withLogistics(0, 1400), "transport_deficit"],
    ["recepción", withLogistics(1200, 0), "reception_deficit"],
  ] as const)("con %s en 0 no programa nada", (_, scenario, type) => {
    const noYield = savePlot(scenario, { ...norte, estimatedYieldTPerHa: null });
    for (const s of [scenario, noYield]) {
      const result = plan(s);
      expect(result.days).toEqual([]);
      expect(find(result.conflicts, type)).toHaveLength(1);
    }
  });

  it("sin rendimiento no inventa toneladas y avisa que no pudo comprobarlo", () => {
    const result = plan(savePlot(demo, { ...norte, estimatedYieldTPerHa: null }));
    const [day] = result.days;
    expect(day.hasUnknownTonnes).toBe(true);
    expect(
      day.assignments.filter((a) => a.plotId === norte.id).map((a) => a.tonnes),
    ).toEqual([null, null]);
    expect(find(result.conflicts, "yield_missing")).toEqual([
      { type: "yield_missing", plotId: norte.id },
    ]);
  });

  it("informa transporte o recepción no declarados", () => {
    const { conflicts } = plan(withLogistics(null, null));
    expect(find(conflicts, "transport_not_declared")).toHaveLength(1);
    expect(find(conflicts, "reception_not_declared")).toHaveLength(1);
  });

  it("si transporte e ingenio empatan, señala ambos", () => {
    expect(plan(withLogistics(1200, 1200)).days[0].limitedBy).toEqual([
      "transport",
      "reception",
    ]);
  });

  it("lo que no cabe en 7 jornadas queda pendiente", () => {
    const result = plan(savePlot(demo, { ...norte, areaHa: 500 }));
    expect(result.days).toHaveLength(PLAN_DAYS);
    expect(result.pending.length).toBeGreaterThan(0);
    expect(find(result.conflicts, "pending_area")).toHaveLength(
      result.pending.length,
    );
  });

  it("sin pronóstico marca el clima como desconocido, no como seco", () => {
    const { conflicts } = plan(demo, {});
    expect(find(conflicts, "weather_unknown")).toHaveLength(2);
    expect(find(conflicts, "rain_alert")).toEqual([]);
  });

  it("sin parcelas habilitadas no hay plan ni conflictos", () => {
    const result = plan({ ...demo, plots: [sur] });
    expect(result).toEqual({ days: [], pending: [], conflicts: [] });
  });

  it("los mismos datos dan siempre el mismo plan y no se modifican", () => {
    const before = structuredClone(demo);
    expect(plan(demo)).toEqual(plan(demo));
    expect(demo).toEqual(before);
  });
});

describe("validador de restricciones", () => {
  const day = (assignments: [string, string, number][]) => [
    {
      date: TODAY,
      assignments: assignments.map(([plotId, machineId, ha]) => ({
        plotId,
        machineId,
        ha,
      })),
    },
  ];
  const types = (days: ReturnType<typeof day>, scenario = demo) =>
    validatePlan(days, scenario).map((v) => v.type);

  it.each([
    ["parcela inexistente", [["x", machineA.id, 1]], "unknown_plot"],
    ["parcela no habilitada", [[sur.id, machineA.id, 1]], "plot_not_enabled"],
    ["equipo inexistente", [[norte.id, "x", 1]], "unknown_machine"],
    [
      "capacidad excedida",
      [
        [norte.id, machineA.id, 10],
        [centro.id, machineA.id, 8.1],
      ],
      "machine_capacity_exceeded",
    ],
    ["hectáreas cero", [[norte.id, machineA.id, 0]], "invalid_ha"],
    ["hectáreas NaN", [[norte.id, machineA.id, NaN]], "invalid_ha"],
  ] as [string, [string, string, number][], string][])(
    "detecta %s",
    (_, assignments, expected) => {
      expect(types(day(assignments))).toEqual([expected]);
    },
  );

  it("detecta transporte y recepción excedidos", () => {
    const all = day([
      [norte.id, machineA.id, 18],
      [norte.id, machineB.id, 12],
    ]);
    expect(types(all)).toEqual(["transport_exceeded", "reception_exceeded"]);
    expect(types(all, withLogistics(1700, 1400))).toEqual(["reception_exceeded"]);
    expect(types(all, withLogistics(null, null))).toEqual([]);
  });

  it("detecta equipos en mantenimiento", () => {
    const scenario = saveMachine(demo, { ...machineA, status: "maintenance" });
    expect(types(day([[norte.id, machineA.id, 1]]), scenario)).toEqual([
      "machine_unavailable",
    ]);
  });

  it("detecta superficie excedida entre varias jornadas y fechas repetidas", () => {
    const [d] = day([[centro.id, machineA.id, 11]]);
    expect(validatePlan([d, d], demo).map((v) => v.type)).toEqual([
      "duplicate_date",
      "area_exceeded",
    ]);
  });
});

describe("500 escenarios aleatorios reproducibles", () => {
  // Generador con semilla fija: los mismos casos en cada ejecución.
  let seed = 20261129;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const pick = <T,>(items: readonly T[]) =>
    items[Math.floor(random() * items.length)];
  const maybe = (value: number) => (random() < 0.2 ? null : value);

  function randomScenario(): Scenario {
    const plots = Array.from({ length: 1 + Math.floor(random() * 6) }, (_, i) => ({
      ...norte,
      id: `p${i}`,
      name: `P${i}`,
      areaHa: Math.round(random() * 12000) / 100 + 0.01,
      status: pick(["enabled", "enabled", "follow_up", "harvested"] as const),
      enabledSince: null,
      estimatedYieldTPerHa: maybe(30 + random() * 60),
    }));
    const machines = Array.from(
      { length: 1 + Math.floor(random() * 4) },
      (_, i): Machine => ({
        ...machineA,
        id: `m${i}`,
        capacityHaPerDay: random() * 30 + 0.1,
        status: pick(["available", "available", "maintenance", "unavailable"]),
      }),
    );
    return {
      version: 1,
      plots,
      machines,
      logistics: {
        transportTPerDay: maybe(random() < 0.1 ? 0 : random() * 3000),
        millReceptionTPerDay: maybe(random() < 0.1 ? 0 : random() * 3000),
        origin: "simulated",
      },
    };
  }

  it("ningún plan viola restricciones y no se pierde superficie", () => {
    let planned = 0;
    for (let i = 0; i < 500; i++) {
      const scenario = randomScenario();
      const result = plan(scenario, {});
      expect(validatePlan(result.days, scenario)).toEqual([]);

      const enabled = scenario.plots
        .filter((p) => p.status === "enabled")
        .reduce((sum, p) => sum + p.areaHa, 0);
      const done = result.days.reduce((sum, d) => sum + d.totalHa, 0);
      const pending = result.pending.reduce((sum, p) => sum + p.ha, 0);
      expect(Math.abs(enabled - done - pending)).toBeLessThan(0.06);
      if (result.days.length > 0) planned++;
    }
    // Evita que la prueba pase solo porque casi todos los planes salen vacíos.
    expect(planned).toBeGreaterThan(200);
  });
});
