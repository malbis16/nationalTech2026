"use client";

import Link from "next/link";
import { useEffect } from "react";
import { StorageNotices } from "@/components/StorageNotices";
import { Button } from "@/components/ui";
import { ForecastCard } from "@/components/weather/ForecastCard";
import type { Scenario } from "@/domain/models";
import { forecastKey, RAIN_ALERT } from "@/domain/weather";
import { useLanguage } from "@/i18n/LanguageProvider";
import { forecastStore } from "@/services/forecastStore";
import { useForecasts } from "@/services/useForecasts";
import { useScenarioState } from "@/services/useScenario";

function refreshAll(scenario: Scenario, force: boolean) {
  const pending = new Map(
    scenario.plots
      .filter((plot) => plot.status !== "harvested")
      .map((plot) => [forecastKey(plot.coordinates), plot.coordinates]),
  );
  for (const coordinates of pending.values()) {
    void forecastStore.refresh(coordinates, force);
  }
}

export default function WeatherPage() {
  const { t } = useLanguage();
  const state = useScenarioState();
  const entries = useForecasts();
  const scenario = state?.scenario;

  useEffect(() => {
    if (scenario) refreshAll(scenario, false);
  }, [scenario]);

  if (!state || !scenario) return <p>{t.common.loading}</p>;

  // Una parcela cosechada ya no necesita pronóstico.
  const plots = scenario.plots.filter((plot) => plot.status !== "harvested");
  const loading = plots.some(
    (plot) => entries[forecastKey(plot.coordinates)]?.loading,
  );

  return (
    <section aria-labelledby="weather-title" className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="weather-title" className="mr-auto text-lg font-semibold">
          {t.modules.weather.name}
        </h2>
        {plots.length > 0 && (
          <Button
            variant="primary"
            disabled={loading}
            onClick={() => refreshAll(scenario, true)}
          >
            {loading ? t.weather.updating : t.weather.refresh}
          </Button>
        )}
      </div>

      <StorageNotices state={state} />

      {plots.length === 0 ? (
        <p className="text-muted">
          {t.weather.empty}{" "}
          <Link href="/parcelas" className="text-brand underline">
            {t.modules.plots.name}
          </Link>
        </p>
      ) : (
        <>
          <p className="text-sm text-muted">
            {t.weather.intro}{" "}
            {t.weather.alertRule
              .replace("{mm}", String(RAIN_ALERT.precipitationMm))
              .replace("{pct}", String(RAIN_ALERT.probabilityPct))}
          </p>
          <ul className="grid gap-4 lg:grid-cols-2">
            {plots.map((plot) => (
              <ForecastCard
                key={plot.id}
                plot={plot}
                entry={entries[forecastKey(plot.coordinates)]}
              />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
