import { z } from "zod";

/**
 * Modelos del dominio. Los tipos se derivan de los esquemas para que la validación y TypeScript
 * no puedan divergir. Los mensajes de error son códigos: la interfaz los traduce.
 */

/** Solo el productor o técnico habilita una parcela; el sistema nunca deduce la madurez. */
export const PLOT_STATUSES = ["follow_up", "enabled", "harvested"] as const;
export const MACHINE_STATUSES = [
  "available",
  "maintenance",
  "unavailable",
] as const;
/** Permite distinguir siempre lo que ingresó el usuario de los datos de demostración. */
export const DATA_ORIGINS = ["user", "simulated"] as const;

const id = z.string().trim().min(1, "id_required");
const name = z
  .string("name_required")
  .trim()
  .min(1, "name_required")
  .max(60, "name_too_long");
const isoDate = z.iso.date("date_invalid");

export const coordinatesSchema = z.object({
  latitude: z
    .number("latitude_invalid")
    .min(-90, "latitude_invalid")
    .max(90, "latitude_invalid"),
  longitude: z
    .number("longitude_invalid")
    .min(-180, "longitude_invalid")
    .max(180, "longitude_invalid"),
});

export const plotSchema = z
  .object({
    id,
    name,
    areaHa: z.number("area_invalid").positive("area_invalid"),
    coordinates: coordinatesSchema,
    status: z.enum(PLOT_STATUSES, "status_invalid"),
    /** Día en que se habilitó para cosecha; null si no aplica o se desconoce. */
    enabledSince: isoDate.nullable(),
    /** Declarado por el productor; null si no hay un dato confiable. Nunca se estima solo. */
    estimatedYieldTPerHa: z
      .number("yield_invalid")
      .positive("yield_invalid")
      .nullable(),
    /** Edad y °Brix son informativos: no habilitan la parcela. */
    caneAgeMonths: z.number("age_invalid").positive("age_invalid").nullable(),
    brixDegrees: z
      .number("brix_invalid")
      .positive("brix_invalid")
      .max(100, "brix_invalid")
      .nullable(),
    origin: z.enum(DATA_ORIGINS, "origin_invalid"),
  })
  .refine((plot) => plot.status === "enabled" || plot.enabledSince === null, {
    path: ["enabledSince"],
    message: "enabled_since_requires_enabled",
  });

export const machineSchema = z.object({
  id,
  name,
  capacityHaPerDay: z.number("capacity_invalid").positive("capacity_invalid"),
  status: z.enum(MACHINE_STATUSES, "status_invalid"),
  origin: z.enum(DATA_ORIGINS, "origin_invalid"),
});

/** Capacidad diaria en toneladas: null es «no declarada»; 0 es «sin capacidad». */
const dailyTonnes = z
  .number("daily_tonnes_invalid")
  .min(0, "daily_tonnes_invalid")
  .nullable();

export const logisticsSchema = z.object({
  transportTPerDay: dailyTonnes,
  millReceptionTPerDay: dailyTonnes,
  origin: z.enum(DATA_ORIGINS, "origin_invalid"),
});

function hasUniqueIds(items: { id: string }[]) {
  return new Set(items.map((item) => item.id)).size === items.length;
}

/** Lo que se guarda en localStorage. `version` permite descartar formatos antiguos. */
export const scenarioSchema = z.object({
  version: z.literal(1, "version_unsupported"),
  plots: z.array(plotSchema).refine(hasUniqueIds, "duplicate_ids"),
  machines: z.array(machineSchema).refine(hasUniqueIds, "duplicate_ids"),
  logistics: logisticsSchema,
});

/** Un dato que la fuente no entrega es null, nunca cero. */
export const forecastDaySchema = z.object({
  date: isoDate,
  precipitationMm: z.number().min(0).nullable(),
  precipitationProbabilityPct: z.number().min(0).max(100).nullable(),
  temperatureMaxC: z.number().nullable(),
  windSpeedMaxKmh: z.number().min(0).nullable(),
});

export const forecastSchema = z.object({
  source: z.enum(["open-meteo", "simulated"]),
  coordinates: coordinatesSchema,
  fetchedAt: z.iso.datetime({ offset: true }),
  days: z
    .array(forecastDaySchema)
    .refine(
      (days) => days.every((day, i) => i === 0 || days[i - 1].date < day.date),
      "dates_not_ascending",
    ),
});

export type PlotStatus = (typeof PLOT_STATUSES)[number];
export type MachineStatus = (typeof MACHINE_STATUSES)[number];
export type DataOrigin = (typeof DATA_ORIGINS)[number];
export type Coordinates = z.infer<typeof coordinatesSchema>;
export type Plot = z.infer<typeof plotSchema>;
export type Machine = z.infer<typeof machineSchema>;
export type Logistics = z.infer<typeof logisticsSchema>;
export type Scenario = z.infer<typeof scenarioSchema>;
export type ForecastDay = z.infer<typeof forecastDaySchema>;
export type Forecast = z.infer<typeof forecastSchema>;
