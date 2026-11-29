// Comprueba la clave de Gemini sin mostrarla.
// Uso: npm run probar:gemini            -> lista los modelos disponibles
//      npm run probar:gemini -- MODELO  -> además, pide una respuesta JSON y mide el tiempo
const BASE = "https://generativelanguage.googleapis.com/v1beta";
const key = process.env.GEMINI_API_KEY?.trim();

if (!key) {
  console.error("Falta GEMINI_API_KEY en .env.local");
  process.exit(1);
}

async function call(path, body) {
  const start = performance.now();
  const response = await fetch(`${BASE}/${path}`, {
    method: body ? "POST" : "GET",
    // La clave viaja en un encabezado para que no quede en la URL.
    headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  const data = await response.json().catch(() => ({}));
  const ms = Math.round(performance.now() - start);
  if (!response.ok) {
    const message = String(data.error?.message ?? "").replaceAll(key, "[clave]");
    throw new Error(`HTTP ${response.status} ${data.error?.status ?? ""}: ${message}`);
  }
  return { data, ms };
}

try {
  const { data, ms } = await call("models?pageSize=1000");
  const names = data.models
    .filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
    .map((m) => m.name.replace("models/", ""));
  console.log(`Clave aceptada (${ms} ms). Modelos con generateContent: ${names.length}`);

  const model = process.argv[2];
  if (!model) {
    console.log(names.join("\n"));
  } else {
    const { data: result, ms: latency } = await call(
      `models/${encodeURIComponent(model)}:generateContent`,
      {
        contents: [
          {
            parts: [
              {
                text: "Datos simulados: 55 ha listas y 30 ha por jornada de capacidad. ¿Cuál es el déficit en hectáreas para una jornada? Explica en una frase.",
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              deficitHa: { type: "NUMBER" },
              explicacion: { type: "STRING" },
            },
            required: ["deficitHa", "explicacion"],
          },
        },
      },
    );
    const text = result.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("");
    const parsed = JSON.parse(text);
    console.log(`Modelo: ${result.modelVersion ?? model} | ${latency} ms`);
    console.log(parsed);
    console.log(`Déficit esperado 25: ${parsed.deficitHa === 25 ? "correcto" : "INCORRECTO"}`);
    console.log("Tokens:", result.usageMetadata?.totalTokenCount);
  }
} catch (error) {
  console.error(`Falló la prueba: ${error.message}`);
  process.exitCode = 1;
}
