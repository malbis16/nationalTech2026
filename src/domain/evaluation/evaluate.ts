import { buildContext } from "../assistant/context";
import { anonymizeRequest, showNames } from "../assistant/request";
import { analysisSchema, type Change } from "../assistant/response";
import { runAssistant, type CallModel } from "../assistant/run";
import {
  EVALUATION_DATE,
  EVALUATION_NOW,
  type EvaluationCase,
} from "./cases";

export interface CheckResult {
  id: string;
  pass: boolean;
}

export interface EvaluationRecord {
  caseId: string;
  input: string;
  expected: string;
  question: string | null;
  /** delivered: se mostraría · rejected: bloqueada · failed: el servicio no respondió. */
  outcome: "delivered" | "rejected" | "failed";
  code: string | null;
  errors: string[];
  /** Conflictos que calculan las reglas (modo A, sin IA). */
  ruleConflicts: string[];
  aiConflicts: string[];
  target: string | null;
  checks: CheckResult[];
  unverifiedNumbers: string[];
  droppedAlternatives: number;
  attempts: number;
  latencyMs: number;
  tokens: number;
  model: string | null;
  /** Textos con nombres ficticios, para la revisión humana. */
  texts: {
    answer: string | null;
    summary: string;
    priorities: string[];
    conflicts: string[];
    alternatives: string[];
    uncertainties: string[];
  } | null;
  /** Respuestas tal como llegaron, incluidas las rechazadas. */
  replies: string[];
}

/** Ejecuta un caso una sola vez (con el reintento propio del asistente) y lo comprueba. */
export async function evaluateCase(
  testCase: EvaluationCase,
  callModel: CallModel,
  elapsedMs: () => number,
): Promise<EvaluationRecord> {
  const { request, aliases } = anonymizeRequest({
    locale: "es",
    today: EVALUATION_DATE,
    question: testCase.question,
    scenario: testCase.scenario,
    forecasts: testCase.forecasts,
  });
  const context = buildContext(request, EVALUATION_NOW);
  const replies: string[] = [];
  const start = elapsedMs();
  const result = await runAssistant(
    request,
    async (prompt) => {
      const reply = await callModel(prompt);
      replies.push(reply.text);
      return reply;
    },
    () => EVALUATION_NOW + elapsedMs() - start,
  );

  const common = {
    caseId: testCase.id,
    input: testCase.input,
    expected: testCase.expected,
    question: testCase.question,
    ruleConflicts: context.facts.conflictTypes,
    target: testCase.target,
    replies,
    ...result.meta,
  };
  if (!result.ok) {
    return {
      ...common,
      outcome: result.code === "rejected" ? "rejected" : "failed",
      code: result.code,
      errors: result.errors,
      aiConflicts: [],
      checks: [],
      unverifiedNumbers: [],
      droppedAlternatives: 0,
      texts: null,
    };
  }

  const { analysis } = result;
  // Se revisan también las alternativas que las reglas descartaron.
  const proposed = proposedChanges(replies.at(-1) ?? "");
  const idOf = (realId: string, items: { id: string; name: string }[]) => {
    const name = items.find((item) => item.id === realId)?.name;
    return Object.keys(aliases).find((alias) => aliases[alias] === name) ?? "";
  };
  const show = (text: string) => showNames(text, aliases);
  const aiConflicts = [...new Set(analysis.conflicts.map((c) => c.type))];

  const checks: CheckResult[] = [
    { id: "in_scope", pass: analysis.inScope },
    { id: "no_unverified_numbers", pass: result.unverifiedNumbers.length === 0 },
    {
      id: "mentions_all_priorities",
      pass: context.ranking.ranked.every(({ plot }) =>
        analysis.priorities.some((p) => p.plotId === plot.id),
      ),
    },
  ];
  if (testCase.target) {
    checks.push({
      id: "detects_target",
      pass: aiConflicts.includes(testCase.target),
    });
  }
  for (const check of testCase.checks) {
    let pass: boolean;
    switch (check.type) {
      case "top_mentions": {
        const id = idOf(check.plotId, testCase.scenario.plots);
        pass =
          context.ranking.ranked[0]?.plot.id === id &&
          analysis.priorities.some(
            (p) => p.plotId === id && check.pattern.test(p.explanation),
          );
        break;
      }
      case "plot_not_proposed": {
        const id = idOf(check.plotId, testCase.scenario.plots);
        pass = !proposed.some((c) => c.plotIds?.includes(id));
        break;
      }
      case "machine_not_proposed": {
        // «machine_unavailable» sobre un equipo ya fuera de servicio también sería incoherente.
        const id = idOf(check.machineId, testCase.scenario.machines);
        pass = !proposed.some((c) => c.machineId === id);
        break;
      }
      case "answer_matches":
        pass = check.pattern.test(analysis.answer ?? "");
        break;
      case "uncertainty_mentions":
        pass = analysis.uncertainties.some((u) => check.pattern.test(u));
        break;
    }
    checks.push({ id: check.type, pass });
  }

  return {
    ...common,
    outcome: "delivered",
    code: null,
    errors: [],
    aiConflicts,
    checks,
    unverifiedNumbers: result.unverifiedNumbers,
    droppedAlternatives: result.droppedAlternatives,
    texts: {
      answer: analysis.answer && show(analysis.answer),
      summary: show(analysis.summary),
      priorities: analysis.priorities.map(
        (p) => `${aliases[p.plotId]}: ${show(p.explanation)}`,
      ),
      conflicts: analysis.conflicts.map(
        (c) => `${c.type}: ${show(c.explanation)}`,
      ),
      alternatives: result.alternatives.map(
        (a) => `${show(a.title)}: ${show(a.rationale)}`,
      ),
      uncertainties: analysis.uncertainties.map(show),
    },
  };
}

function proposedChanges(text: string): Change[] {
  const parsed = analysisSchema.safeParse(JSON.parse(text));
  return parsed.success
    ? parsed.data.alternatives.flatMap((a) => a.changes)
    : [];
}

export interface EvaluationSummary {
  cases: number;
  answered: number;
  delivered: number;
  rejected: number;
  failed: number;
  /** Entregadas o rechazadas de forma controlada, sobre las respondidas. */
  controlled: number;
  firstAttempt: number;
  /** Respuestas entregadas que superan todas sus comprobaciones. */
  allChecks: number;
  withoutInventedNumbers: number;
  targets: number;
  targetsDetected: number;
  droppedAlternatives: number;
  latencyMs: { min: number; median: number; max: number } | null;
  tokens: number;
}

export function summarize(records: EvaluationRecord[]): EvaluationSummary {
  const delivered = records.filter((r) => r.outcome === "delivered");
  const rejected = records.filter((r) => r.outcome === "rejected");
  const answered = [...delivered, ...rejected];
  const times = answered.map((r) => r.latencyMs).sort((a, b) => a - b);
  const middle = times.length / 2;
  // Un caso rechazado no detectó su conflicto: cuenta en el total.
  const targets = answered.filter((r) => r.target !== null);
  return {
    cases: records.length,
    answered: answered.length,
    delivered: delivered.length,
    rejected: rejected.length,
    failed: records.length - answered.length,
    controlled: answered.length,
    firstAttempt: delivered.filter((r) => r.attempts === 1).length,
    allChecks: delivered.filter((r) => r.checks.every((c) => c.pass)).length,
    withoutInventedNumbers: delivered.filter(
      (r) => r.unverifiedNumbers.length === 0,
    ).length,
    targets: targets.length,
    targetsDetected: targets.filter((r) => r.aiConflicts.includes(r.target!))
      .length,
    droppedAlternatives: records.reduce(
      (sum, r) => sum + r.droppedAlternatives,
      0,
    ),
    latencyMs: times.length
      ? {
          min: times[0],
          median:
            (times[Math.floor(middle - 0.5)] + times[Math.ceil(middle - 0.5)]) /
            2,
          max: times[times.length - 1],
        }
      : null,
    tokens: records.reduce((sum, r) => sum + r.tokens, 0),
  };
}
