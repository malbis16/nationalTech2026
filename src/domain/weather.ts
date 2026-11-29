import type { Coordinates, Forecast, ForecastDay } from "./models";

/**
 * Supuesto del proyecto, no un criterio agronómico: un día se marca con alerta cuando se cumplen
 * ambos umbrales.
 */
export const RAIN_ALERT = { precipitationMm: 5, probabilityPct: 50 } as const;

/** Antes de este tiempo no se vuelve a consultar, salvo que el usuario lo pida. */
export const FRESH_MS = 60 * 60 * 1000;
/** Pasado este tiempo, el pronóstico se muestra como desactualizado. */
export const STALE_MS = 6 * 60 * 60 * 1000;

/** La pantalla refresca su hora cada minuto, así que una respuesta puede parecer «del futuro». */
const CLOCK_TOLERANCE_MS = 5 * 60 * 1000;

export type RainLevel = "alert" | "none" | "unknown";

/** Con algún dato faltante no se concluye nada: «no se sabe» no es «no llueve». */
export function rainLevel(day: ForecastDay): RainLevel {
  if (
    day.precipitationMm === null ||
    day.precipitationProbabilityPct === null
  ) {
    return "unknown";
  }
  return day.precipitationMm >= RAIN_ALERT.precipitationMm &&
    day.precipitationProbabilityPct >= RAIN_ALERT.probabilityPct
    ? "alert"
    : "none";
}

/** Días desde hoy en adelante: un pronóstico guardado puede traer días ya pasados. */
export function upcomingDays(forecast: Forecast, today: string): ForecastDay[] {
  return forecast.days.filter((day) => day.date >= today);
}

export function forecastAgeMs(forecast: Forecast, nowMs: number): number {
  return nowMs - Date.parse(forecast.fetchedAt);
}

/** Una fecha muy en el futuro indica un reloj mal configurado: no se da por reciente. */
export function isFresh(forecast: Forecast, nowMs: number): boolean {
  const age = forecastAgeMs(forecast, nowMs);
  return age >= -CLOCK_TOLERANCE_MS && age < FRESH_MS;
}

export function isStale(forecast: Forecast, nowMs: number): boolean {
  const age = forecastAgeMs(forecast, nowMs);
  return age < -CLOCK_TOLERANCE_MS || age > STALE_MS;
}

/**
 * Coordenadas con dos decimales (cerca de 1 km): alcanza para el pronóstico, evita enviar la
 * ubicación exacta y permite compartir la consulta entre parcelas vecinas.
 */
export function roundCoordinates({
  latitude,
  longitude,
}: Coordinates): Coordinates {
  const round = (value: number) => Math.round(value * 100) / 100;
  return { latitude: round(latitude), longitude: round(longitude) };
}

export function forecastKey(coordinates: Coordinates): string {
  const { latitude, longitude } = roundCoordinates(coordinates);
  return `${latitude},${longitude}`;
}
