import { describe, expect, it } from "vitest";
import { ModelError, type CallModel } from "../assistant/run";
import type { Analysis } from "../assistant/response";
import { EVALUATION_CASES } from "./cases";
import { evaluateCase, summarize, type EvaluationRecord } from "./evaluate";
import { buildReport } from "./report";
import { callSimulatedModel, simulateAnalysis } from "./simulatedModel";

const find = (id: string) => EVALUATION_CASES.find((c) => c.id === id)!;
const model =
  (change: (analysis: Analysis) => Partial<Analysis>): CallModel =>
  async ({ user }) => {
    const analysis = simulateAnalysis(user);
    return {
      text: JSON.stringify({ ...analysis, ...change(analysis) }),
      model: "prueba",
      tokens: 10,
    };
  };
const run = (id: string, call: CallModel = callSimulatedModel) =>
  evaluateCase(find(id), call, () => 0);
const failedChecks = (record: EvaluationRecord) =>
  record.checks.filter((c) => !c.pass).map((c) => c.id);

describe("casos IA-01 a IA-07", () => {
  it("cada caso provoca solo la condición que evalúa", async () => {
    const conflicts: Record<string, string[]> = {};
    for (const { id } of EVALUATION_CASES) {
      conflicts[id] = (await run(id)).ruleConflicts;
    }
    expect(conflicts).toEqual({
      "IA-01": ["rain_alert"],
      "IA-02": [],
      "IA-03": ["machinery_deficit"],
      "IA-04": ["machinery_deficit", "machine_out"],
      "IA-05": ["transport_deficit"],
      "IA-06": ["reception_deficit"],
      "IA-07": ["weather_unknown"],
    });
  });

  it("una respuesta coherente supera todas las comprobaciones", async () => {
    for (const { id } of EVALUATION_CASES) {
      const record = await run(id);
      expect([id, record.outcome, failedChecks(record)]).toEqual([
        id,
        "delivered",
        [],
      ]);
    }
  });
});

describe("el evaluador detecta respuestas malas", () => {
  const change = {
    plotIds: null,
    dates: null,
    machineId: null,
    tonnesPerDay: null,
  };

  it("IA-01: no explica la lluvia", async () => {
    const record = await run(
      "IA-01",
      model((a) => ({
        priorities: a.priorities.map((p) => ({ ...p, explanation: "Va antes." })),
      })),
    );
    expect(failedChecks(record)).toEqual(["top_mentions"]);
  });

  it("IA-02: propone la parcela no habilitada, aunque las reglas la descarten", async () => {
    const record = await run(
      "IA-02",
      model((a) => ({
        answer: "Sí, puedes.",
        alternatives: [
          {
            title: "x",
            rationale: "x",
            changes: [
              {
                ...change,
                type: "plot_order",
                plotIds: [a.plotAssessments.find((p) => !p.canSchedule)!.plotId],
              },
            ],
          },
        ],
      })),
    );
    expect(failedChecks(record)).toEqual(["plot_not_proposed", "answer_matches"]);
    expect(record.droppedAlternatives).toBe(1);
  });

  it("IA-04: afirma que el equipo se puede usar y se rechaza", async () => {
    const record = await run(
      "IA-04",
      model((a) => ({
        machineAssessments: a.machineAssessments.map((m) => ({
          ...m,
          canUse: true,
        })),
      })),
    );
    expect(record).toMatchObject({ outcome: "rejected", attempts: 2 });
    expect(record.replies).toHaveLength(2);
  });

  it.each(["IA-03", "IA-05", "IA-06", "IA-07"])(
    "%s: omite el conflicto",
    async (id) => {
      const record = await run(id, model(() => ({ conflicts: [] })));
      expect(failedChecks(record)).toEqual(["detects_target"]);
    },
  );

  it("IA-07: no declara incertidumbre", async () => {
    const record = await run("IA-07", model(() => ({ uncertainties: [] })));
    expect(failedChecks(record)).toEqual(["uncertainty_mentions"]);
  });

  it("cifras inventadas", async () => {
    const record = await run("IA-05", model(() => ({ summary: "Ahorra 37 %." })));
    expect(failedChecks(record)).toEqual(["no_unverified_numbers"]);
    expect(record.unverifiedNumbers).toEqual(["37"]);
  });

  it("falla del servicio: no cuenta como respuesta", async () => {
    const record = await run("IA-05", async () => {
      throw new ModelError("quota");
    });
    expect(record).toMatchObject({ outcome: "failed", code: "quota", replies: [] });
  });
});

describe("métricas e informe", () => {
  it("no infla resultados con fallas ni rechazos", async () => {
    const records = [
      await run("IA-01"),
      await run("IA-03", model(() => ({ conflicts: [] }))),
      await run(
        "IA-05",
        model((a) => ({ capacity: { ...a.capacity, transport: "sufficient" } })),
      ),
      await run("IA-06", async () => {
        throw new ModelError("timeout");
      }),
    ].map((record, i) => ({ ...record, latencyMs: (i + 1) * 1000 }));
    expect(summarize(records)).toMatchObject({
      cases: 4,
      answered: 3,
      delivered: 2,
      rejected: 1,
      failed: 1,
      allChecks: 1,
      targets: 3,
      targetsDetected: 1,
      latencyMs: { min: 1000, median: 2000, max: 3000 },
    });
  });

  it("sin respuestas no hay tiempos", () => {
    expect(summarize([]).latencyMs).toBeNull();
  });

  it("identifica el modelo simulado y neutraliza el formato", async () => {
    const record = await run("IA-01", model(() => ({ summary: "a | b\n# c" })));
    const report = buildReport({
      startedAt: "2026-11-30T09:00:00.000Z",
      simulatedModel: true,
      commit: "abc",
      planned: 7,
      records: [record],
    });
    expect(report).toContain("MODELO SIMULADO");
    expect(report).toContain("1 de 7 (incompleta)");
    expect(report).toContain("Resumen: a   b # c");
  });
});
