"use client";

import { useSyncExternalStore } from "react";
import { forecastStore, type ForecastEntries } from "./forecastStore";

const SERVER_STATE: ForecastEntries = {};

export function useForecasts(): ForecastEntries {
  return useSyncExternalStore(
    forecastStore.subscribe,
    forecastStore.getState,
    () => SERVER_STATE,
  );
}
