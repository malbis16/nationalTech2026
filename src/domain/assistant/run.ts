import { computeAlternatives, type Alternative } from "./alternatives";
import { buildContext } from "./context";
import { buildPrompt, type Prompt } from "./prompt";
import type { AssistantRequest } from "./request";
import { analysisSchema, type Analysis } from "./response";
import { findFactErrors, findUnverifiedNumbers } from "./verify";

export const ASSISTANT_ERRORS = [
  "not_configured",
  "invalid_request",
  "too_many_requests",
  "quota",
  "unavailable",
  "timeout",
  "network",
  "rejected",
] as const;
export type AssistantErrorCode = (typeof ASSISTANT_ERRORS)[number];

export class ModelError extends Error {
  readonly code: AssistantErrorCode;

  constructor(code: AssistantErrorCode) {
    super(code);
    this.code = code;
  }
}

export interface ModelReply {
  text: string;
  model: string;
  tokens: number | null;
}

export type CallModel = (prompt: Prompt) => Promise<ModelReply>;

export interface AssistantMeta {
  model: string | null;
  attempts: number;
  latencyMs: number;
  tokens: number;
}

export type AssistantResult =
  | {
      ok: true;
      analysis: Analysis;
      alternatives: Alternative[];
      droppedAlternatives: number;
      unverifiedNumbers: string[];
      meta: AssistantMeta;
    }
  | {
      ok: false;
      code: AssistantErrorCode;
      /** Motivos del rechazo, para la evidencia de pruebas. */
      errors: string[];
      meta: AssistantMeta;
    };

const MAX_ATTEMPTS = 2;

/** Pide el análisis, lo verifica y recalcula las alternativas. Nunca devuelve una respuesta sin verificar. */
export async function runAssistant(
  request: AssistantRequest,
  callModel: CallModel,
  now: () => number = Date.now,
): Promise<AssistantResult> {
  const start = now();
  const context = buildContext(request, start);
  const meta: AssistantMeta = {
    model: null,
    attempts: 0,
    latencyMs: 0,
    tokens: 0,
  };
  let errors: string[] = [];

  while (meta.attempts < MAX_ATTEMPTS) {
    meta.attempts++;
    let reply: ModelReply;
    try {
      reply = await callModel(buildPrompt(request, context, errors));
    } catch (error) {
      return {
        ok: false,
        code: error instanceof ModelError ? error.code : "unavailable",
        errors,
        meta: { ...meta, latencyMs: now() - start },
      };
    }
    meta.model = reply.model;
    meta.tokens += reply.tokens ?? 0;

    const parsed = parseAnalysis(reply.text);
    errors =
      "errors" in parsed
        ? parsed.errors
        : findFactErrors(parsed.analysis, context.facts);
    if ("analysis" in parsed && errors.length === 0) {
      const { analysis } = parsed;
      const { alternatives, dropped } = computeAlternatives(
        analysis.inScope ? analysis.alternatives : [],
        request,
        context.ranking.ranked,
      );
      return {
        ok: true,
        analysis,
        alternatives,
        droppedAlternatives: dropped,
        unverifiedNumbers: findUnverifiedNumbers(
          // Las alternativas descartadas no se muestran, tampoco se revisan.
          { ...analysis, alternatives },
          context.data,
          request.question,
        ),
        meta: { ...meta, latencyMs: now() - start },
      };
    }
  }
  return {
    ok: false,
    code: "rejected",
    errors,
    meta: { ...meta, latencyMs: now() - start },
  };
}

function parseAnalysis(
  text: string,
): { analysis: Analysis } | { errors: string[] } {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { errors: ["response is not valid JSON"] };
  }
  const result = analysisSchema.safeParse(json);
  return result.success
    ? { analysis: result.data }
    : {
        errors: result.error.issues.map(
          (issue) => `${issue.path.join(".")}: ${issue.message}`,
        ),
      };
}
