import { z } from "zod";
import {
  forecastSchema,
  type Coordinates,
  type Forecast,
} from "@/domain/models";
import { roundCoordinates } from "@/domain/weather";

const ENDPOINT = "https://api.open-meteo.com/v1/forecast";
const FORECAST_DAYS = 7;
const TIMEOUT_MS = 10_000;

const VARIABLES = [
  "precipitation_sum",
  "precipitation_probability_max",
  "temperature_2m_max",
  "wind_speed_10m_max",
] as const;

export type WeatherErrorCode = "network" | "service" | "format";

export class WeatherError extends Error {
  constructor(readonly code: WeatherErrorCode) {
    super(code);
  }
}

const series = z.array(z.number().nullable()).optional();

const responseSchema = z.object({
  daily: z.object({
    time: z.array(z.string()).min(1),
    precipitation_sum: series,
    precipitation_probability_max: series,
    temperature_2m_max: series,
    wind_speed_10m_max: series,
  }),
});

export function forecastUrl(coordinates: Coordinates): string {
  const { latitude, longitude } = roundCoordinates(coordinates);
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    daily: VARIABLES.join(","),
    timezone: "America/La_Paz",
    forecast_days: String(FORECAST_DAYS),
  });
  return `${ENDPOINT}?${params}`;
}

/** Convierte la respuesta de Open-Meteo al modelo propio, rechazando lo que no cumpla. */
export function parseForecast(
  payload: unknown,
  coordinates: Coordinates,
  fetchedAt: string,
): Forecast {
  const response = responseSchema.safeParse(payload);
  if (!response.success) throw new WeatherError("format");
  const { daily } = response.data;

  // Una serie ausente son datos faltantes; una de otra longitud no se puede alinear con los días.
  if (
    VARIABLES.some((name) => daily[name] && daily[name].length !== daily.time.length)
  ) {
    throw new WeatherError("format");
  }

  const forecast = forecastSchema.safeParse({
    source: "open-meteo",
    coordinates: roundCoordinates(coordinates),
    fetchedAt,
    days: daily.time.map((date, i) => ({
      date,
      precipitationMm: daily.precipitation_sum?.[i] ?? null,
      precipitationProbabilityPct:
        daily.precipitation_probability_max?.[i] ?? null,
      temperatureMaxC: daily.temperature_2m_max?.[i] ?? null,
      windSpeedMaxKmh: daily.wind_speed_10m_max?.[i] ?? null,
    })),
  });
  if (!forecast.success) throw new WeatherError("format");
  return forecast.data;
}

export async function fetchForecast(
  coordinates: Coordinates,
): Promise<Forecast> {
  let response: Response;
  try {
    response = await fetch(forecastUrl(coordinates), {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new WeatherError("network");
  }
  if (!response.ok) throw new WeatherError("service");

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new WeatherError("format");
  }
  return parseForecast(payload, coordinates, new Date().toISOString());
}
