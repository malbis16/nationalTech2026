import type { Facts } from "./context";
import type { Analysis } from "./response";

/**
 * Contrasta las afirmaciones de la IA con las reglas. Cualquier error invalida la respuesta.
 * Los mensajes se devuelven al modelo en el reintento.
 */
export function findFactErrors(analysis: Analysis, facts: Facts): string[] {
  // Fuera de alcance no se muestra ningún texto de la IA: no hay afirmaciones que comprobar.
  if (!analysis.inScope) return [];
  const errors: string[] = [];

  for (const [id, expected] of Object.entries(facts.canSchedule)) {
    const claims = analysis.plotAssessments.filter((a) => a.plotId === id);
    if (claims.length !== 1 || claims[0].canSchedule !== expected) {
      errors.push(`plotAssessments: ${id} canSchedule must be ${expected}`);
    }
  }
  for (const { plotId } of analysis.plotAssessments) {
    if (!Object.hasOwn(facts.canSchedule, plotId)) {
      errors.push(`plotAssessments: unknown plot ${plotId}`);
    }
  }

  for (const [id, expected] of Object.entries(facts.canUse)) {
    const claims = analysis.machineAssessments.filter((a) => a.machineId === id);
    if (claims.length !== 1 || claims[0].canUse !== expected) {
      errors.push(`machineAssessments: ${id} canUse must be ${expected}`);
    }
  }
  for (const { machineId } of analysis.machineAssessments) {
    if (!Object.hasOwn(facts.canUse, machineId)) {
      errors.push(`machineAssessments: unknown machine ${machineId}`);
    }
  }

  for (const resource of ["machinery", "transport", "reception"] as const) {
    if (analysis.capacity[resource] !== facts.capacity[resource]) {
      errors.push(
        `capacity: ${resource} must be ${facts.capacity[resource]}`,
      );
    }
  }

  for (const { plotId } of analysis.priorities) {
    if (facts.canSchedule[plotId] !== true) {
      errors.push(`priorities: ${plotId} cannot be prioritized`);
    }
  }
  for (const { type } of analysis.conflicts) {
    if (!facts.conflictTypes.includes(type)) {
      errors.push(`conflicts: ${type} does not exist in the plan`);
    }
  }
  return errors;
}

/** Textos redactados por la IA que se muestran al usuario. */
export function analysisTexts(analysis: Analysis): string[] {
  return [
    analysis.answer ?? "",
    analysis.summary,
    ...analysis.priorities.map((p) => p.explanation),
    ...analysis.conflicts.map((c) => c.explanation),
    ...analysis.alternatives.flatMap((a) => [a.title, a.rationale]),
    ...analysis.uncertainties,
  ];
}

function collectNumbers(value: unknown, into: Set<number>) {
  if (typeof value === "number") into.add(value);
  else if (typeof value === "string") {
    for (const part of value.match(/\d+(\.\d+)?/g) ?? []) into.add(Number(part));
  } else if (value && typeof value === "object") {
    for (const item of Object.values(value)) collectNumbers(item, into);
  }
}

/**
 * Cifras del texto que no aparecen en los datos enviados. No detecta comparaciones mal redactadas,
 * pero sí números inventados. Se toleran conteos pequeños y redondeos.
 */
export function findUnverifiedNumbers(
  analysis: Analysis,
  data: object,
  question: string | null,
): string[] {
  const known = new Set<number>();
  collectNumbers(data, known);
  collectNumbers(question ?? "", known);
  // Las cifras hipotéticas que la propia IA declara como cambio son visibles para el usuario.
  collectNumbers(
    analysis.alternatives.map((a) => a.changes),
    known,
  );
  const values = [...known];

  const unverified = new Set<string>();
  for (const text of analysisTexts(analysis)) {
    const withoutIds = text.replace(/\[?\b[PM]\d+\b\]?/g, " ");
    for (const match of withoutIds.match(/\d+(?:[.,]\d+)*/g) ?? []) {
      if (!readings(match).some((r) => matchesKnown(r, values))) {
        unverified.add(match);
      }
    }
  }
  return [...unverified];
}

interface Reading {
  value: number;
  decimals: number;
}

/** «1.650» puede ser 1650 o 1,65: se aceptan ambas lecturas. */
function readings(text: string): Reading[] {
  const result: Reading[] = [];
  if (/^\d+([.,]\d+)?$/.test(text)) {
    result.push({
      value: Number(text.replace(",", ".")),
      decimals: text.split(/[.,]/)[1]?.length ?? 0,
    });
  }
  const grouped = text.match(/^(\d{1,3}(?:([.,])\d{3})(?:\2\d{3})*)(?:[.,](\d+))?$/);
  if (grouped) {
    const decimals = grouped[3] ?? "";
    result.push({
      value: Number(
        grouped[1].replace(/[.,]/g, "") + (decimals && `.${decimals}`),
      ),
      decimals: decimals.length,
    });
  }
  return result;
}

function matchesKnown({ value, decimals }: Reading, known: number[]): boolean {
  if (decimals === 0 && value <= 10) return true;
  return known.some(
    (k) => Math.abs(k - value) <= 0.5 * 10 ** -decimals + 1e-9,
  );
}
