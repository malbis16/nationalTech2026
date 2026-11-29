import { addDays } from "./dates";
import type { Forecast, ForecastDay, Scenario } from "./models";

/**
 * Escenario FICTICIO de demostración. Superficies, estados y capacidades de cosechadoras salen del
 * documento de contexto. Rendimientos, edades, °Brix, transporte, recepción y fechas son inventados;
 * las coordenadas son puntos aproximados en Santa Cruz (Bolivia), no parcelas reales. Parcela Sur
 * deja datos en null a propósito, para mostrar cómo se trata la información faltante.
 * `today` (AAAA-MM-DD) se recibe como parámetro para que sea reproducible.
 */
export function createDemoScenario(today: string): Scenario {
  return {
    version: 1,
    plots: [
      {
        id: "demo-norte",
        name: "Parcela Norte",
        areaHa: 35,
        coordinates: { latitude: -17.10475, longitude: -63.24303 },
        status: "enabled",
        enabledSince: addDays(today, -4),
        estimatedYieldTPerHa: 55,
        caneAgeMonths: 12,
        brixDegrees: 19,
        origin: "simulated",
      },
      {
        id: "demo-centro",
        name: "Parcela Centro",
        areaHa: 20,
        coordinates: { latitude: -17.15704, longitude: -63.24165 },
        status: "enabled",
        enabledSince: addDays(today, -1),
        estimatedYieldTPerHa: 50,
        caneAgeMonths: 11,
        brixDegrees: 18,
        origin: "simulated",
      },
      {
        id: "demo-sur",
        name: "Parcela Sur",
        areaHa: 40,
        coordinates: { latitude: -17.2195, longitude: -63.2402 },
        status: "follow_up",
        enabledSince: null,
        estimatedYieldTPerHa: null,
        caneAgeMonths: 9,
        brixDegrees: null,
        origin: "simulated",
      },
    ],
    machines: [
      {
        id: "demo-cosechadora-a",
        name: "Cosechadora A",
        capacityHaPerDay: 18,
        status: "available",
        origin: "simulated",
      },
      {
        id: "demo-cosechadora-b",
        name: "Cosechadora B",
        capacityHaPerDay: 12,
        status: "available",
        origin: "simulated",
      },
    ],
    logistics: {
      transportTPerDay: 1200,
      millReceptionTPerDay: 1400,
      origin: "simulated",
    },
  };
}

/** [precipitación mm, probabilidad %, temperatura máxima °C, viento máximo km/h] */
const DEMO_WEATHER = [
  [0, 10, 32, 18],
  [0, 20, 33, 20],
  [12, 75, 28, 28],
  [22, 85, 26, 32],
  [3, 45, 29, 22],
  [0, 15, 31, 16],
  [0, 10, 32, 15],
] as const;

/** Pronóstico FICTICIO, para pruebas o para una demostración sin conexión. */
export function createDemoForecast(today: string): Forecast {
  return {
    source: "simulated",
    coordinates: { latitude: -17.16, longitude: -63.24 },
    fetchedAt: `${today}T06:00:00-04:00`,
    days: DEMO_WEATHER.map(
      ([rain, probability, temperature, wind], index): ForecastDay => ({
        date: addDays(today, index),
        precipitationMm: rain,
        precipitationProbabilityPct: probability,
        temperatureMaxC: temperature,
        windSpeedMaxKmh: wind,
      }),
    ),
  };
}
