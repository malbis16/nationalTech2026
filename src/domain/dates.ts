/** Suma días a una fecha AAAA-MM-DD, en UTC para que no dependa de la zona horaria. */
export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Fecha AAAA-MM-DD en Bolivia (UTC-4 todo el año), sin importar la zona del equipo. */
export function todayInBolivia(now: Date = new Date()): string {
  return new Date(now.getTime() - 4 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
}

/** Días enteros entre dos fechas AAAA-MM-DD. */
export function daysBetween(from: string, to: string): number {
  return Math.round(
    (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) /
      (24 * 60 * 60 * 1000),
  );
}
