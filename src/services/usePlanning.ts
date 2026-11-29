"use client";

import { useEffect, useMemo } from "react";
import { useNow } from "@/components/useNow";
import { todayInBolivia } from "@/domain/dates";
import type { Scenario } from "@/domain/models";
import { buildPlan } from "@/domain/planner";
import { rankPlots, type ForecastsByPlot } from "@/domain/priority";
import { forecastKey, isStale } from "@/domain/weather";
import { forecastStore } from "./forecastStore";
import { useForecasts } from "./useForecasts";
import { useScenarioState } from "./useScenario";

/** Consulta el pronóstico de cada ubicación con parcelas por cosechar. */
export function refreshForecasts(scenario: Scenario, force: boolean) {
  const pending = new Map(
    scenario.plots
      .filter((plot) => plot.status !== "harvested")
      .map((plot) => [forecastKey(plot.coordinates), plot.coordinates]),
  );
  for (const coordinates of pending.values()) {
    void forecastStore.refresh(coordinates, force);
  }
}

/** Escenario y pronósticos actuales, con prioridades y plan recalculados al cambiar los datos. */
export function usePlanning() {
  const state = useScenarioState();
  const entries = useForecasts();
  const now = useNow();
  const today = todayInBolivia(new Date(now));
  const scenario = state?.scenario;

  useEffect(() => {
    if (scenario) refreshForecasts(scenario, false);
  }, [scenario]);

  const result = useMemo(() => {
    if (!scenario) return null;
    const forecasts: ForecastsByPlot = Object.fromEntries(
      scenario.plots.map((plot) => [
        plot.id,
        entries[forecastKey(plot.coordinates)]?.forecast ?? null,
      ]),
    );
    const ranking = rankPlots(scenario, forecasts, today);
    const plan = buildPlan(scenario, ranking.ranked, forecasts, today);
    return { scenario, forecasts, ranking, plan };
  }, [scenario, entries, today]);

  if (!state || !result) return null;

  const enabled = result.ranking.ranked.map(({ plot }) => plot);
  return {
    ...result,
    state,
    today,
    weatherLoading: enabled.some(
      (plot) => entries[forecastKey(plot.coordinates)]?.loading,
    ),
    weatherStale: enabled.some((plot) => {
      const forecast = result.forecasts[plot.id];
      return forecast !== null && isStale(forecast, now);
    }),
  };
}
