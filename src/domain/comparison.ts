import type { Analysis } from "./assistant/response";
import type { Conflict, Plan } from "./planner";
import type { RankedPlot, Ranking } from "./priority";

/** Casos del documento del proyecto y los conflictos que los representan. */
const CASES = {
  priority: [],
  machinery: ["machinery_deficit", "no_machines", "pending_area"],
  transport: ["transport_deficit"],
  reception: ["reception_deficit"],
  rain: ["rain_alert"],
  availability: ["machine_out"],
  missing_data: [
    "yield_missing",
    "weather_unknown",
    "transport_not_declared",
    "reception_not_declared",
  ],
} as const satisfies Record<string, readonly Conflict["type"][]>;

export type ComparisonCase = keyof typeof CASES;

export interface ComparisonRow {
  id: ComparisonCase;
  /** Modo A: lo que muestran las reglas. */
  top: RankedPlot | null;
  conflicts: Conflict[];
  missing: RankedPlot[];
  /** Modo B: textos que agrega la IA. */
  aiTexts: string[];
}

export interface Comparison {
  /** Solo los casos presentes en estos datos. */
  rows: ComparisonRow[];
  absent: ComparisonCase[];
  /** Tipos de conflicto que calculan las reglas y cuántos interpreta la IA. */
  conflictTypes: number;
  explainedTypes: number;
}

export function compareModes(
  ranking: Ranking,
  plan: Plan,
  analysis: Analysis | null,
): Comparison {
  const top = ranking.ranked[0] ?? null;
  const all = (Object.keys(CASES) as ComparisonCase[]).map(
    (id): ComparisonRow => {
      const types: readonly string[] = CASES[id];
      const explanations = (analysis?.conflicts ?? [])
        .filter((c) => types.includes(c.type))
        .map((c) => c.explanation);
      const isData = id === "missing_data";
      return {
        id,
        top: id === "priority" ? top : null,
        conflicts: plan.conflicts.filter((c) => types.includes(c.type)),
        missing: isData
          ? ranking.ranked.filter((item) => item.missing.length > 0)
          : [],
        aiTexts:
          id === "priority"
            ? (analysis?.priorities ?? [])
                .filter((p) => p.plotId === top?.plot.id)
                .map((p) => p.explanation)
            : isData
              ? [...explanations, ...(analysis?.uncertainties ?? [])]
              : explanations,
      };
    },
  );
  const present = (row: ComparisonRow) =>
    row.top !== null ||
    row.conflicts.length > 0 ||
    row.missing.length > 0 ||
    row.aiTexts.length > 0;

  const types = new Set<string>(plan.conflicts.map((c) => c.type));
  const explained = new Set(analysis?.conflicts.map((c) => c.type));
  return {
    rows: all.filter(present),
    absent: all.filter((row) => !present(row)).map((row) => row.id),
    conflictTypes: types.size,
    explainedTypes: [...types].filter((type) => explained.has(type)).length,
  };
}
