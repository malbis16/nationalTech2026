import { assistantRequestSchema } from "@/domain/assistant/request";
import {
  runAssistant,
  type AssistantErrorCode,
  type AssistantResult,
} from "@/domain/assistant/run";
import { callGemini } from "@/services/gemini";

export const maxDuration = 60;

const MAX_BODY = 200_000;
const MAX_PER_MINUTE = 10;

// Límite por proceso: frena el consumo accidental, no sustituye un control por usuario.
let recent: number[] = [];

const STATUS: Partial<Record<AssistantErrorCode, number>> = {
  invalid_request: 400,
  too_many_requests: 429,
  quota: 429,
  timeout: 504,
  not_configured: 503,
};

function failure(code: AssistantErrorCode): Response {
  return respond({
    ok: false,
    code,
    errors: [],
    meta: { model: null, attempts: 0, latencyMs: 0, tokens: 0 },
  });
}

function respond(result: AssistantResult): Response {
  return Response.json(result, {
    status: result.ok ? 200 : (STATUS[result.code] ?? 502),
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request): Promise<Response> {
  const body = await request.text();
  if (body.length > MAX_BODY) return failure("invalid_request");

  let json: unknown;
  try {
    json = JSON.parse(body);
  } catch {
    return failure("invalid_request");
  }
  const parsed = assistantRequestSchema.safeParse(json);
  if (!parsed.success) return failure("invalid_request");

  const now = Date.now();
  recent = recent.filter((time) => now - time < 60_000);
  if (recent.length >= MAX_PER_MINUTE) return failure("too_many_requests");
  recent.push(now);

  return respond(await runAssistant(parsed.data, callGemini));
}
