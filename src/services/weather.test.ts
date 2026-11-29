import { afterEach, describe, expect, it, vi } from "vitest";
import { createDemoForecast } from "@/domain/demoScenario";
import type { Forecast } from "@/domain/models";
import {
  forecastKey,
  isFresh,
  isStale,
  rainLevel,
  upcomingDays,
} from "@/domain/weather";
import { createForecastStore, FORECASTS_KEY } from "./forecastStore";
import {
  fetchForecast,
  forecastUrl,
  parseForecast,
  WeatherError,
} from "./openMeteo";

const COORDS = { latitude: -17.16443, longitude: -63.24411 };
const FETCHED_AT = "2026-11-29T15:00:00.000Z";
const NOW = Date.parse(FETCHED_AT);
const HOUR = 60 * 60 * 1000;

const payload = {
  daily: {
    time: ["2026-11-29", "2026-11-30"],
    precipitation_sum: [0, 12.4],
    precipitation_probability_max: [10, null],
    temperature_2m_max: [32.1, 28],
    wind_speed_10m_max: [18, 25.5],
  },
};
const forecast = parseForecast(payload, COORDS, FETCHED_AT);
const withDaily = (change: object) => ({
  daily: { ...payload.daily, ...change },
});

afterEach(() => vi.unstubAllGlobals());

describe("reglas del clima", () => {
  const day = createDemoForecast("2026-11-29").days[0];

  it.each([
    [5, 50, "alert"],
    [12.9, 53, "alert"],
    [4.9, 100, "none"],
    [50, 49, "none"],
    [null, 90, "unknown"],
    [0, null, "unknown"],
  ])("%s mm y %s %% → %s", (mm, pct, expected) => {
    expect(
      rainLevel({
        ...day,
        precipitationMm: mm,
        precipitationProbabilityPct: pct,
      }),
    ).toBe(expected);
  });

  it("oculta los días pasados", () => {
    expect(upcomingDays(forecast, "2026-11-30").map((d) => d.date)).toEqual([
      "2026-11-30",
    ]);
  });

  it("distingue reciente, vigente y desactualizado", () => {
    const at = (hours: number) => [
      isFresh(forecast, NOW + hours * HOUR),
      isStale(forecast, NOW + hours * HOUR),
    ];
    expect(at(0.5)).toEqual([true, false]);
    expect(at(3)).toEqual([false, false]);
    expect(at(6.1)).toEqual([false, true]);
    expect(at(-1)).toEqual([false, true]);
    // La hora de la pantalla puede ir segundos por detrás de la respuesta.
    expect(at(-0.01)).toEqual([true, false]);
  });

  it("parcelas vecinas comparten la consulta", () => {
    expect(forecastKey(COORDS)).toBe(
      forecastKey({ latitude: -17.1599, longitude: -63.2401 }),
    );
  });
});

describe("Open-Meteo", () => {
  it("envía solo coordenadas redondeadas y las variables pedidas", () => {
    const params = new URL(forecastUrl(COORDS)).searchParams;
    expect([...params.keys()].sort()).toEqual([
      "daily",
      "forecast_days",
      "latitude",
      "longitude",
      "timezone",
    ]);
    expect(params.get("latitude")).toBe("-17.16");
    expect(params.get("longitude")).toBe("-63.24");
  });

  it("convierte la respuesta y conserva los datos faltantes como null", () => {
    expect(forecast).toMatchObject({ source: "open-meteo", fetchedAt: FETCHED_AT });
    expect(forecast.days[1]).toEqual({
      date: "2026-11-30",
      precipitationMm: 12.4,
      precipitationProbabilityPct: null,
      temperatureMaxC: 28,
      windSpeedMaxKmh: 25.5,
    });
  });

  it("una serie ausente queda como dato faltante", () => {
    const parsed = parseForecast(
      withDaily({ precipitation_sum: undefined }),
      COORDS,
      FETCHED_AT,
    );
    expect(parsed.days.map((d) => d.precipitationMm)).toEqual([null, null]);
  });

  it.each([
    ["vacía", {}],
    ["sin días", withDaily({ time: [] })],
    ["series de otra longitud", withDaily({ precipitation_sum: [1] })],
    ["lluvia negativa", withDaily({ precipitation_sum: [-1, 0] })],
    ["fecha inválida", withDaily({ time: ["hoy", "mañana"] })],
    ["texto por número", withDaily({ temperature_2m_max: ["32", "28"] })],
  ])("rechaza una respuesta %s", (_, bad) => {
    expect(() => parseForecast(bad, COORDS, FETCHED_AT)).toThrow(
      new WeatherError("format"),
    );
  });

  it.each([
    ["network", () => Promise.reject(new TypeError("sin red"))],
    ["service", () => Promise.resolve(new Response("", { status: 503 }))],
    ["format", () => Promise.resolve(new Response("<html>"))],
  ])("informa el error %s", async (code, response) => {
    vi.stubGlobal("fetch", vi.fn(response));
    await expect(fetchForecast(COORDS)).rejects.toMatchObject({ code });
  });
});

describe("almacén de pronósticos", () => {
  function setup(saved?: Record<string, unknown>) {
    const data = new Map<string, string>();
    if (saved) data.set(FORECASTS_KEY, JSON.stringify(saved));
    const fetchMock = vi.fn<() => Promise<Forecast>>(() =>
      Promise.resolve(forecast),
    );
    const clock = { now: NOW };
    const store = createForecastStore({
      getStorage: () => ({
        getItem: (key) => data.get(key) ?? null,
        setItem: (key, value) => void data.set(key, value),
      }),
      fetchForecast: fetchMock,
      now: () => clock.now,
    });
    return { store, fetchMock, clock, data };
  }
  const key = forecastKey(COORDS);

  it("consulta, guarda y no repite mientras sea reciente", async () => {
    const { store, fetchMock, clock, data } = setup();
    await store.refresh(COORDS);
    await store.refresh(COORDS);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(JSON.parse(data.get(FORECASTS_KEY)!)[key]).toEqual(forecast);

    await store.refresh(COORDS, true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    clock.now += 2 * HOUR;
    await store.refresh(COORDS);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("no lanza dos consultas simultáneas a la misma ubicación", async () => {
    const { store, fetchMock } = setup();
    await Promise.all([store.refresh(COORDS), store.refresh(COORDS, true)]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("si falla, conserva el último pronóstico y muestra el error", async () => {
    const { store, fetchMock } = setup({ [key]: forecast });
    fetchMock.mockRejectedValueOnce(new WeatherError("network"));
    await store.refresh(COORDS, true);
    expect(store.getState()[key]).toEqual({
      forecast,
      loading: false,
      error: "network",
    });

    await store.refresh(COORDS, true);
    expect(store.getState()[key].error).toBeNull();
  });

  it("descarta caché dañada o de más de 7 días", () => {
    expect(setup({ [key]: { days: "x" } }).store.getState()).toEqual({});
    const { store, clock } = setup({ [key]: forecast });
    clock.now += 8 * 24 * HOUR;
    expect(store.getState()).toEqual({});
  });
});
