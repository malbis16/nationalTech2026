import { describe, expect, it, vi } from "vitest";
import { createDemoForecast, createDemoScenario } from "../demoScenario";
import type { Scenario } from "../models";
import { buildPlan } from "../planner";
import { rankPlots } from "../priority";
import { buildContext } from "./context";
import {
  anonymizeRequest,
  assistantRequestSchema,
  showNames,
} from "./request";
import type { Analysis, Change } from "./response";
import { ModelError, runAssistant } from "./run";
import { findUnverifiedNumbers } from "./verify";

const TODAY = "2026-11-29";
const NOW = Date.parse("2026-11-29T12:00:00-04:00");
const demo = createDemoScenario(TODAY);
const forecast = createDemoForecast(TODAY);

function prepare(scenario: Scenario = demo, question: string | null = null) {
  return anonymizeRequest({
    locale: "es",
    today: TODAY,
    question,
    scenario,
    forecasts: Object.fromEntries(scenario.plots.map((p) => [p.id, forecast])),
  });
}
const { request, aliases } = prepare();
const context = buildContext(request, NOW);

const change = (partial: Partial<Change> & Pick<Change, "type">): Change => ({
  plotIds: null,
  dates: null,
  machineId: null,
  tonnesPerDay: null,
  ...partial,
});

const valid: Analysis = {
  inScope: true,
  answer: null,
  summary: "El transporte limita la primera jornada: 1200 t/día.",
  priorities: [
    { plotId: "P1", explanation: "[P1] espera 4 días." },
    { plotId: "P2", explanation: "[P2] cabe en una jornada." },
  ],
  conflicts: [
    { type: "transport_deficit", explanation: "Faltan 450 t de transporte." },
  ],
  alternatives: [],
  uncertainties: ["Los datos son simulados."],
  plotAssessments: [
    { plotId: "P1", canSchedule: true },
    { plotId: "P2", canSchedule: true },
    { plotId: "P3", canSchedule: false },
  ],
  machineAssessments: [
    { machineId: "M1", canUse: true },
    { machineId: "M2", canUse: true },
  ],
  capacity: {
    machinery: "insufficient",
    transport: "insufficient",
    reception: "insufficient",
  },
};

const reply = (analysis: unknown) => ({
  text: typeof analysis === "string" ? analysis : JSON.stringify(analysis),
  model: "prueba",
  tokens: 100,
});
const run = (analysis: unknown, r = request) =>
  runAssistant(r, async () => reply(analysis), () => NOW);
const withAlternative = (...changes: Change[]): Analysis => ({
  ...valid,
  alternatives: [{ title: "Alternativa", rationale: "Motivo.", changes }],
});

describe("privacidad", () => {
  const secret: Scenario = {
    ...demo,
    plots: demo.plots.map((p) => ({ ...p, name: `Finca de Juan ${p.id}` })),
    machines: demo.machines.map((m) => ({ ...m, name: `Máquina Pérez ${m.id}` })),
  };

  it("ni nombres, ni ids, ni coordenadas salen del navegador", () => {
    const { request: sent } = prepare(secret);
    const text = JSON.stringify(sent);
    expect(text).not.toMatch(/Juan|Pérez|demo-|-17\.|-63\./);
    expect(assistantRequestSchema.safeParse(sent).success).toBe(true);
  });

  it("reemplaza nombres registrados en la pregunta y los repone al mostrar", () => {
    const { request: sent } = prepare(
      demo,
      "¿Por qué la parcela NORTE o Parcela Norte va antes que Parcela Centro?",
    );
    expect(sent.question).toBe(
      "¿Por qué la [P2] o [P2] va antes que [P1]?",
    );
    expect(showNames("[P1] y P2 usan [M1]; [P9] no existe", aliases)).toBe(
      "Parcela Centro y Parcela Norte usan Cosechadora A; [P9] no existe",
    );
  });

  it("el contexto del modelo no incluye coordenadas", () => {
    expect(JSON.stringify(context.data)).not.toMatch(/latitude|longitude/);
  });
});

describe("mismos datos en los dos modos", () => {
  it("los empates se resuelven igual con alias que con nombres", () => {
    const plot = demo.plots[0];
    const machine = demo.machines[0];
    const tied: Scenario = {
      ...demo,
      // Doce parcelas y cosechadoras iguales, en orden inverso al de desempate.
      plots: Array.from({ length: 12 }, (_, i) => ({
        ...plot,
        id: `x${i}`,
        name: `Lote ${String.fromCharCode(90 - i)}`,
      })),
      machines: Array.from({ length: 12 }, (_, i) => ({
        ...machine,
        id: `m${String.fromCharCode(122 - i)}`,
        name: `Equipo ${i}`,
      })),
      logistics: { ...demo.logistics, transportTPerDay: 900 },
    };
    const forecasts = Object.fromEntries(tied.plots.map((p) => [p.id, forecast]));
    const real = buildPlan(
      tied,
      rankPlots(tied, forecasts, TODAY).ranked,
      forecasts,
      TODAY,
    );
    const sent = prepare(tied);
    const { plan } = buildContext(sent.request, NOW);

    const names = new Map(
      [...tied.plots, ...tied.machines].map((x) => [x.id, x.name]),
    );
    const named = (days: typeof plan.days, name: (id: string) => string) =>
      days.map((d) => ({
        ...d,
        assignments: d.assignments.map((a) => ({
          ...a,
          plotId: name(a.plotId),
          machineId: name(a.machineId),
        })),
      }));
    expect(plan.days.length).toBeGreaterThan(0);
    expect(named(plan.days, (id) => sent.aliases[id])).toEqual(
      named(real.days, (id) => names.get(id)!),
    );
  });
});

describe("hechos calculados por las reglas", () => {
  it("coinciden con el escenario de demostración", () => {
    expect(context.facts).toMatchObject({
      canSchedule: { P1: true, P2: true, P3: false },
      canUse: { M1: true, M2: true },
      capacity: {
        machinery: "insufficient",
        transport: "insufficient",
        reception: "insufficient",
      },
    });
  });

  it("sin capacidad declarada o sin rendimientos, el transporte es desconocido", () => {
    const undeclared = prepare({
      ...demo,
      logistics: { ...demo.logistics, transportTPerDay: null },
    });
    const noYield = prepare({
      ...demo,
      plots: demo.plots.map((p) => ({ ...p, estimatedYieldTPerHa: null })),
    });
    for (const { request: r } of [undeclared, noYield]) {
      expect(buildContext(r, NOW).facts.capacity.transport).toBe("unknown");
    }
  });
});

describe("verificación de la respuesta", () => {
  it("acepta una respuesta coherente", async () => {
    expect(await run(valid)).toMatchObject({
      ok: true,
      droppedAlternatives: 0,
      unverifiedNumbers: [],
      meta: { model: "prueba", attempts: 1, tokens: 100 },
    });
  });

  it.each([
    [
      "una parcela no habilitada se puede programar",
      {
        plotAssessments: [
          ...valid.plotAssessments.slice(0, 2),
          { plotId: "P3", canSchedule: true },
        ],
      },
    ],
    [
      "omite evaluar una parcela",
      { plotAssessments: valid.plotAssessments.slice(0, 2) },
    ],
    [
      "prioriza una parcela no habilitada",
      { priorities: [{ plotId: "P3", explanation: "Cosechar [P3]." }] },
    ],
    [
      "prioriza una parcela inexistente",
      { priorities: [{ plotId: "P9", explanation: "x" }] },
    ],
    [
      "el transporte alcanza",
      { capacity: { ...valid.capacity, transport: "sufficient" } },
    ],
    [
      "hay un conflicto inexistente",
      { conflicts: [{ type: "no_machines", explanation: "x" }] },
    ],
    [
      "existe otra máquina",
      {
        machineAssessments: [
          ...valid.machineAssessments,
          { machineId: "M9", canUse: true },
        ],
      },
    ],
    ["falta un campo", { summary: undefined }],
    ["resumen vacío", { summary: "  " }],
  ])("rechaza si afirma que %s", async (_, bad) => {
    const result = await run({ ...valid, ...bad });
    expect(result).toMatchObject({
      ok: false,
      code: "rejected",
      meta: { attempts: 2 },
    });
    expect(!result.ok && result.errors.length).toBeGreaterThan(0);
  });

  it("fuera de alcance no exige afirmaciones ni devuelve alternativas", async () => {
    const result = await run({
      ...withAlternative(change({ type: "plot_order", plotIds: ["P2"] })),
      inScope: false,
      plotAssessments: [],
      machineAssessments: [],
    });
    expect(result).toMatchObject({ ok: true, alternatives: [] });
  });

  it("rechaza usar un equipo en mantenimiento", async () => {
    const { request: r } = prepare({
      ...demo,
      machines: demo.machines.map((m, i) =>
        i === 0 ? { ...m, status: "maintenance" } : m,
      ),
    });
    const result = await run(
      {
        ...valid,
        conflicts: [],
        capacity: {
          machinery: "insufficient",
          transport: "sufficient",
          reception: "sufficient",
        },
      },
      r,
    );
    expect(result).toMatchObject({
      ok: false,
      errors: ["machineAssessments: M1 canUse must be false"],
    });
  });

  it.each(["no es json", "", "[]", "null"])(
    "rechaza de forma controlada %j",
    async (text) => {
      expect(await run(text)).toMatchObject({ ok: false, code: "rejected" });
    },
  );

  it("reintenta una vez indicando el error, y acepta la corrección", async () => {
    const call = vi
      .fn()
      .mockResolvedValueOnce(
        reply({ ...valid, capacity: { ...valid.capacity, transport: "unknown" } }),
      )
      .mockResolvedValueOnce(reply(valid));
    const result = await runAssistant(request, call, () => NOW);
    expect(result).toMatchObject({ ok: true, meta: { attempts: 2, tokens: 200 } });
    expect(call.mock.calls[1][0].user).toContain(
      "capacity: transport must be insufficient",
    );
  });

  it.each(["timeout", "quota", "unavailable", "network", "not_configured"] as const)(
    "informa %s sin reintentar",
    async (code) => {
      const call = vi.fn().mockRejectedValue(new ModelError(code));
      expect(await runAssistant(request, call)).toMatchObject({ ok: false, code });
      expect(call).toHaveBeenCalledTimes(1);
    },
  );
});

describe("alternativas recalculadas por las reglas", () => {
  async function compute(...changes: Change[]) {
    const result = await run(withAlternative(...changes));
    if (!result.ok) throw new Error(result.errors.join());
    return result;
  }

  it("cambia el orden de las parcelas habilitadas", async () => {
    const { alternatives } = await compute(
      change({ type: "plot_order", plotIds: ["P1"] }),
    );
    // Sin el cambio, la primera es P2 (Parcela Norte).
    expect(context.plan.days[0].assignments[0].plotId).toBe("P2");
    expect(alternatives[0].plan.days[0].assignments[0].plotId).toBe("P1");
    expect(alternatives[0]).toMatchObject({
      hypothetical: false,
      metrics: { plannedHa: 55, pendingHa: 0 },
    });
  });

  it("salta los días indicados", async () => {
    const { alternatives } = await compute(
      change({ type: "skip_dates", dates: ["2026-11-29", "2026-11-30"] }),
    );
    expect(alternatives[0].plan.days[0].date).toBe("2026-12-01");
  });

  it("simula perder una máquina o tener más transporte, como hipótesis", async () => {
    const lost = await compute(
      change({ type: "machine_unavailable", machineId: "M1" }),
    );
    expect(lost.alternatives[0]).toMatchObject({
      hypothetical: true,
      metrics: { workdays: 5 },
    });
    const more = await compute(
      change({ type: "transport_t_per_day", tonnesPerDay: 1700 }),
      change({ type: "reception_t_per_day", tonnesPerDay: 1700 }),
    );
    expect(more.alternatives[0]).toMatchObject({
      hypothetical: true,
      metrics: { workdays: 2 },
    });
  });

  it.each([
    ["ordenar una parcela no habilitada", change({ type: "plot_order", plotIds: ["P3"] })],
    ["parcelas repetidas", change({ type: "plot_order", plotIds: ["P1", "P1"] })],
    ["orden vacío", change({ type: "plot_order" })],
    ["fecha fuera del plan", change({ type: "skip_dates", dates: ["2027-01-01"] })],
    ["fecha mal escrita", change({ type: "skip_dates", dates: ["2026-12-1"] })],
    ["máquina inexistente", change({ type: "machine_unavailable", machineId: "M9" })],
    ["toneladas negativas", change({ type: "transport_t_per_day", tonnesPerDay: -1 })],
    ["toneladas ausentes", change({ type: "reception_t_per_day" })],
  ])("descarta: %s", async (_, bad) => {
    const result = await compute(bad);
    expect(result.alternatives).toEqual([]);
    expect(result.droppedAlternatives).toBe(1);
  });

  it("no modifica el escenario original", async () => {
    const before = structuredClone(request);
    await compute(change({ type: "machine_unavailable", machineId: "M1" }));
    expect(request).toEqual(before);
  });
});

describe("cifras no verificadas", () => {
  const check = (summary: string, question: string | null = null) =>
    findUnverifiedNumbers({ ...valid, summary }, context.data, question);

  it.each([
    "Se cortan 1650 t, o 1.650 t, frente a 1,200 t.",
    "Primera jornada: 21,81 ha (unas 22 ha).",
    "Puntaje 41,9 para [P1] el 2026-11-30.",
    "Hay 2 cosechadoras y 3 jornadas.",
  ])("acepta cifras de los datos: %s", (text) => {
    expect(check(text)).toEqual([]);
  });

  it("señala cifras inventadas", () => {
    expect(check("Ahorraría 37 % y 98.765 dólares.")).toEqual(["37", "98.765"]);
  });

  it("acepta cifras que aporta el usuario en su pregunta", () => {
    expect(check("Con 777 t/día.", "¿Y si tengo 777 t/día?")).toEqual([]);
  });
});
