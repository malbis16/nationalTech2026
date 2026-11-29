import type { Prompt } from "@/domain/assistant/prompt";
import { analysisJsonSchema } from "@/domain/assistant/response";
import { ModelError, type ModelReply } from "@/domain/assistant/run";

/** Solo para el servidor: usa la clave secreta. */
const BASE = "https://generativelanguage.googleapis.com/v1beta/models";
export const DEFAULT_MODEL = "gemini-3.6-flash";
const TIMEOUT_MS = 30_000;

export async function callGemini(prompt: Prompt): Promise<ModelReply> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) throw new ModelError("not_configured");
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;

  let response: Response;
  let payload: GeminiResponse;
  try {
    response = await fetch(
      `${BASE}/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        // En un encabezado, para que la clave no quede en la URL.
        headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: prompt.system }] },
          contents: [{ role: "user", parts: [{ text: prompt.user }] }],
          generationConfig: {
            responseMimeType: "application/json",
            responseJsonSchema: analysisJsonSchema(),
            // Las reglas ya calcularon: con poco razonamiento basta y responde antes.
            thinkingConfig: { thinkingLevel: "low" },
          },
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );
    payload = (await response.json().catch(() => ({}))) as GeminiResponse;
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    throw new ModelError(timedOut ? "timeout" : "network");
  }

  if (!response.ok) {
    // Solo el estado: el mensaje podría incluir detalles de la cuenta.
    console.error(`Gemini respondió ${response.status}`, payload.error?.status);
    throw new ModelError(response.status === 429 ? "quota" : "unavailable");
  }

  const text = (payload.candidates?.[0]?.content?.parts ?? [])
    .filter((part) => !part.thought)
    .map((part) => part.text ?? "")
    .join("");
  return {
    text,
    model: payload.modelVersion ?? model,
    tokens: payload.usageMetadata?.totalTokenCount ?? null,
  };
}

interface GeminiResponse {
  candidates?: {
    content?: { parts?: { text?: string; thought?: boolean }[] };
  }[];
  usageMetadata?: { totalTokenCount?: number };
  modelVersion?: string;
  error?: { status?: string };
}
