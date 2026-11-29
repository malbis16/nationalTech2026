/**
 * Convierte texto de formulario a número. Acepta punto o coma solo como separador decimal; cualquier
 * otro formato (por ejemplo, «1.200,5») da NaN para que la validación lo rechace.
 */
export function parseDecimal(text: string): number {
  const normalized = text.trim().replace(",", ".");
  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(normalized)
    ? Number(normalized)
    : NaN;
}

/** Campo opcional: vacío significa «no se conoce» (null), no cero. */
export function parseOptionalDecimal(text: string): number | null {
  return text.trim() === "" ? null : parseDecimal(text);
}
