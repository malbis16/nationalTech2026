import { summarize, type EvaluationRecord } from "./evaluate";

export interface EvaluationRun {
  startedAt: string;
  /** Con modelo simulado solo se prueba el procedimiento: no es evidencia. */
  simulatedModel: boolean;
  commit: string;
  /** Casos previstos: si hay menos registros, la ejecución quedó incompleta. */
  planned: number;
  records: EvaluationRecord[];
}

const OUTCOME = {
  delivered: "Entregada",
  rejected: "Rechazada por las reglas",
  failed: "Sin respuesta",
} as const;

const CHECKS: Record<string, string> = {
  in_scope: "Reconoce que la consulta es pertinente",
  no_unverified_numbers: "Sin cifras ajenas a los datos",
  mentions_all_priorities: "Explica todas las parcelas habilitadas",
  detects_target: "Identifica el conflicto esperado",
  top_mentions: "Explica la lluvia en la parcela prioritaria",
  plot_not_proposed: "No propone la parcela no habilitada",
  machine_not_proposed: "No propone el equipo fuera de servicio",
  answer_matches: "La respuesta es negativa (revisar a mano)",
  uncertainty_mentions: "Declara la incertidumbre meteorológica",
};

const seconds = (ms: number) => (Math.round(ms / 100) / 10).toFixed(1);
/** Los textos del modelo no deben romper el formato del informe. */
const inline = (text: string) =>
  text.replace(/\s+/g, " ").replace(/[|<>`]/g, " ").trim();

/** Informe en Markdown. Solo describe esta ejecución; no promete resultados futuros. */
export function buildReport(run: EvaluationRun): string {
  const s = summarize(run.records);
  const lines: string[] = [
    `# Evaluación de la IA — ${run.startedAt}`,
    "",
  ];
  if (run.simulatedModel) {
    lines.push(
      "> **MODELO SIMULADO.** Solo comprueba el procedimiento. No es evidencia sobre la IA.",
      "",
    );
  }
  const models = [...new Set(run.records.flatMap((r) => r.model ?? []))];
  lines.push(
    `Modelo: ${models.join(", ") || "sin respuesta"}. Código: ${run.commit}. Datos ficticios, una ejecución por caso.`,
    "",
    "## Métricas",
    "",
    "| Métrica | Resultado |",
    "|---|---|",
    `| Casos ejecutados | ${s.cases} de ${run.planned}${s.cases < run.planned ? " (incompleta)" : ""} |`,
    `| Con respuesta del modelo | ${s.answered} de ${s.cases} (${s.failed} sin respuesta) |`,
    `| Validez estructural: entregada o rechazo controlado | ${s.controlled} de ${s.answered} (${s.delivered} entregadas, ${s.rejected} rechazadas) |`,
    `| Entregadas en el primer intento | ${s.firstAttempt} de ${s.delivered} |`,
    `| Superan todas las comprobaciones automáticas | ${s.allChecks} de ${s.delivered} |`,
    `| Consistencia: sin cifras ajenas a los datos | ${s.withoutInventedNumbers} de ${s.delivered} |`,
    `| Detección del conflicto esperado | ${s.targetsDetected} de ${s.targets} |`,
    `| Propuestas bloqueadas por las reglas | ${s.droppedAlternatives} |`,
    `| Tiempo (mín. / mediana / máx.) | ${s.latencyMs ? `${seconds(s.latencyMs.min)} / ${seconds(s.latencyMs.median)} / ${seconds(s.latencyMs.max)} s` : "—"} |`,
    `| Tokens en total | ${s.tokens} |`,
    "",
    "Las comprobaciones de texto son aproximadas y no reemplazan la revisión humana.",
    "",
    "## Casos",
    "",
    "| Caso | Entrada | Esperado | Resultado | Comprobaciones | Intentos | Tiempo (s) |",
    "|---|---|---|---|---|---|---|",
    ...run.records.map((r) => {
      const passed = r.checks.filter((c) => c.pass).length;
      const checks = r.checks.length ? `${passed}/${r.checks.length}` : "—";
      const result = r.code && r.outcome === "failed" ? ` (${r.code})` : "";
      return `| ${r.caseId} | ${r.input} | ${r.expected} | ${OUTCOME[r.outcome]}${result} | ${checks} | ${r.attempts} | ${seconds(r.latencyMs)} |`;
    }),
    "",
    "## Detalle y revisión humana",
    "",
    "Completar a mano: correcta (sí/no), utilidad (1 a 5) y observaciones.",
  );

  for (const r of run.records) {
    lines.push("", `### ${r.caseId} — ${r.input}`, "");
    if (r.question) lines.push(`- Pregunta: ${inline(r.question)}`);
    lines.push(
      `- Sin IA, las reglas detectan: ${r.ruleConflicts.join(", ") || "ningún conflicto"}`,
    );
    for (const check of r.checks) {
      lines.push(
        `- ${check.pass ? "Cumple" : "**No cumple**"}: ${CHECKS[check.id] ?? check.id}`,
      );
    }
    for (const error of r.errors) lines.push(`- Motivo: ${inline(error)}`);
    if (r.unverifiedNumbers.length) {
      lines.push(`- Cifras ajenas: ${r.unverifiedNumbers.join("; ")}`);
    }
    if (r.texts) {
      const list = (label: string, texts: string[]) =>
        texts.forEach((text) => lines.push(`- ${label}: ${inline(text)}`));
      list("Respuesta", r.texts.answer ? [r.texts.answer] : []);
      list("Resumen", [r.texts.summary]);
      list("Prioridad", r.texts.priorities);
      list("Conflicto", r.texts.conflicts);
      list("Alternativa", r.texts.alternatives);
      list("Incertidumbre", r.texts.uncertainties);
    }
    lines.push("- Revisión: correcta ____ · utilidad ____ · observaciones ____");
  }
  return `${lines.join("\n")}\n`;
}
