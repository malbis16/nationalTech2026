import type { AssistantRequest } from "@/domain/assistant/request";
import type { AssistantResult } from "@/domain/assistant/run";

const TIMEOUT_MS = 70_000;

// Evita gastar cuota al repetir exactamente la misma consulta en esta sesión.
const cache = new Map<string, AssistantResult>();

function failed(code: "network" | "timeout" | "unavailable"): AssistantResult {
  return {
    ok: false,
    code,
    errors: [],
    meta: { model: null, attempts: 0, latencyMs: 0, tokens: 0 },
  };
}

export async function askAssistant(
  request: AssistantRequest,
): Promise<{ result: AssistantResult; cached: boolean }> {
  const key = JSON.stringify(request);
  const known = cache.get(key);
  if (known) return { result: known, cached: true };

  let result: AssistantResult;
  try {
    const response = await fetch("/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: key,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const body = (await response.json().catch(() => null)) as
      | AssistantResult
      | null;
    result = typeof body?.ok === "boolean" ? body : failed("unavailable");
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    result = failed(timedOut ? "timeout" : "network");
  }
  if (result.ok) cache.set(key, result);
  return { result, cached: false };
}
