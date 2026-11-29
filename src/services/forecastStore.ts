import { z } from "zod";
import {
  forecastSchema,
  type Coordinates,
  type Forecast,
} from "@/domain/models";
import { forecastAgeMs, forecastKey, isFresh } from "@/domain/weather";
import { fetchForecast, WeatherError, type WeatherErrorCode } from "./openMeteo";

export const FORECASTS_KEY = "planificador-cosecha:forecasts";
const KEEP_MS = 7 * 24 * 60 * 60 * 1000;

export interface ForecastEntry {
  /** Último pronóstico obtenido; se conserva aunque falle una actualización. */
  forecast: Forecast | null;
  loading: boolean;
  error: WeatherErrorCode | null;
}

export type ForecastEntries = Record<string, ForecastEntry>;

const EMPTY_ENTRY: ForecastEntry = {
  forecast: null,
  loading: false,
  error: null,
};

interface Dependencies {
  getStorage: () => Pick<Storage, "getItem" | "setItem">;
  fetchForecast: (coordinates: Coordinates) => Promise<Forecast>;
  now: () => number;
}

/** Pronósticos por ubicación, guardados en el navegador para poder usarlos sin conexión. */
export function createForecastStore({
  getStorage,
  fetchForecast,
  now,
}: Dependencies) {
  let entries: ForecastEntries | null = null;
  const listeners = new Set<() => void>();

  function load(): ForecastEntries {
    try {
      const saved = z
        .record(z.string(), forecastSchema)
        .parse(JSON.parse(getStorage().getItem(FORECASTS_KEY) ?? "{}"));
      return Object.fromEntries(
        Object.entries(saved)
          .filter(([, forecast]) => forecastAgeMs(forecast, now()) < KEEP_MS)
          .map(([key, forecast]) => [key, { ...EMPTY_ENTRY, forecast }]),
      );
    } catch {
      // Es una caché: si no se puede leer, se vuelve a consultar.
      return {};
    }
  }

  function getState(): ForecastEntries {
    entries ??= load();
    return entries;
  }

  function setEntry(key: string, change: Partial<ForecastEntry>) {
    const current = getState();
    entries = {
      ...current,
      [key]: { ...(current[key] ?? EMPTY_ENTRY), ...change },
    };
    listeners.forEach((listener) => listener());
  }

  function persist() {
    const saved = Object.fromEntries(
      Object.entries(getState()).flatMap(([key, { forecast }]) =>
        forecast ? [[key, forecast]] : [],
      ),
    );
    try {
      getStorage().setItem(FORECASTS_KEY, JSON.stringify(saved));
    } catch {
      // Sin persistencia el pronóstico sigue disponible en memoria.
    }
  }

  return {
    getState,

    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    /** Consulta el pronóstico. Sin `force`, no repite una consulta reciente. */
    async refresh(coordinates: Coordinates, force = false): Promise<void> {
      const key = forecastKey(coordinates);
      const entry = getState()[key] ?? EMPTY_ENTRY;
      if (entry.loading) return;
      if (!force && entry.forecast && isFresh(entry.forecast, now())) return;

      setEntry(key, { loading: true, error: null });
      try {
        const forecast = await fetchForecast(coordinates);
        setEntry(key, { forecast, loading: false });
        persist();
      } catch (error) {
        setEntry(key, {
          loading: false,
          error: error instanceof WeatherError ? error.code : "service",
        });
      }
    },
  };
}

export const forecastStore = createForecastStore({
  getStorage: () => window.localStorage,
  fetchForecast,
  now: () => Date.now(),
});
