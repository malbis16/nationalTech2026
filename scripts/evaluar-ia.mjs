// Ejecuta los casos IA-01 a IA-07 una vez cada uno y guarda la evidencia.
// Uso: npm run evaluar:ia                     -> modelo simulado, sin gastar cuota
//      npm run evaluar:ia -- --real           -> Gemini; hasta 14 solicitudes (7 casos, 1 reintento)
//      npm run evaluar:ia -- --real IA-03     -> solo esos casos
// Cada ejecución crea archivos nuevos: nunca se sobrescriben resultados anteriores.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Node ejecuta TypeScript directamente; solo faltan el alias «@/» y las extensiones.
const SRC = new URL("../src/", import.meta.url);
registerHooks({
  resolve(specifier, context, next) {
    const url = specifier.startsWith("@/")
      ? new URL(specifier.slice(2), SRC)
      : specifier.startsWith(".") && context.parentURL?.startsWith(SRC.href)
        ? new URL(specifier, context.parentURL)
        : null;
    if (!url) return next(specifier, context);
    const file = new URL(`${url.href}.ts`);
    return next(existsSync(file) ? file.href : url.href, context);
  },
});

const PAUSE_MS = 15_000;
const args = process.argv.slice(2);
const real = args.includes("--real");
const only = args.filter((arg) => arg !== "--real");

const { EVALUATION_CASES } = await import("../src/domain/evaluation/cases.ts");
const { evaluateCase } = await import("../src/domain/evaluation/evaluate.ts");
const { buildReport } = await import("../src/domain/evaluation/report.ts");
const { callSimulatedModel } = await import(
  "../src/domain/evaluation/simulatedModel.ts"
);
const { callGemini } = await import("../src/services/gemini.ts");

const unknown = only.filter((id) => !EVALUATION_CASES.some((c) => c.id === id));
if (unknown.length) {
  console.error(`Casos desconocidos: ${unknown.join(", ")}`);
  process.exit(1);
}
if (real && !process.env.GEMINI_API_KEY?.trim()) {
  console.error("Falta GEMINI_API_KEY en .env.local");
  process.exit(1);
}

function git(...gitArgs) {
  try {
    return execFileSync("git", gitArgs, { encoding: "utf8" }).trim();
  } catch {
    return "";
  }
}
// Solo importa si cambió el código evaluado, no la documentación.
const dirty = git("status", "--porcelain", "--", "src", "scripts") !== "";
const commit = `${git("rev-parse", "--short", "HEAD") || "sin git"}${dirty ? " con cambios sin commit" : ""}`;

const cases = only.length
  ? EVALUATION_CASES.filter((c) => only.includes(c.id))
  : EVALUATION_CASES;
const run = {
  startedAt: new Date().toISOString(),
  simulatedModel: !real,
  commit,
  planned: cases.length,
  records: [],
};
// Lo simulado va a una carpeta temporal: no debe confundirse con evidencia.
const dir = real ? "docs/evidencia" : join(tmpdir(), "evaluacion-simulada");
mkdirSync(dir, { recursive: true });
const file = join(dir, `ia-${run.startedAt.replace(/[:.]/g, "-")}`);

function save() {
  writeFileSync(`${file}.json`, `${JSON.stringify(run, null, 2)}\n`);
  writeFileSync(`${file}.md`, buildReport(run));
}

console.log(
  real
    ? `Gemini real: ${cases.length} casos, hasta ${cases.length * 2} solicitudes.`
    : "Modelo simulado: no gasta cuota ni sirve como evidencia.",
);
for (const [index, testCase] of cases.entries()) {
  if (real && index > 0) {
    await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
  }
  const record = await evaluateCase(
    testCase,
    real ? callGemini : callSimulatedModel,
    () => performance.now(),
  );
  run.records.push({ ...record, latencyMs: Math.round(record.latencyMs) });
  // Se guarda tras cada caso, para no perder nada si se interrumpe.
  save();
  const passed = record.checks.filter((c) => c.pass).length;
  console.log(
    `${record.caseId} ${record.outcome}${record.code ? ` (${record.code})` : ""} · comprobaciones ${passed}/${record.checks.length} · intentos ${record.attempts} · ${Math.round(record.latencyMs)} ms`,
  );
  if (record.code === "quota" || record.code === "not_configured") {
    console.error("Se detiene para no insistir sin cuota. Los casos restantes no se ejecutaron.");
    process.exitCode = 1;
    break;
  }
}
console.log(`Informe: ${file}.md`);
