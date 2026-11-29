"use client";

import Link from "next/link";
import { useEffect } from "react";
import { StorageNotices } from "@/components/StorageNotices";
import { Button, PageHeader } from "@/components/ui";
import { ForecastCard } from "@/components/weather/ForecastCard";
import { forecastKey, RAIN_ALERT } from "@/domain/weather";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useForecasts } from "@/services/useForecasts";
import { refreshForecasts } from "@/services/usePlanning";
import { useScenarioState } from "@/services/useScenario";

export default function WeatherPage() {
  const { t } = useLanguage();
  const state = useScenarioState();
  const entries = useForecasts();
  const scenario = state?.scenario;

  useEffect(() => {
    if (scenario) refreshForecasts(scenario, false);
  }, [scenario]);

  if (!state || !scenario) return <p>{t.common.loading}</p>;

  // Una parcela cosechada ya no necesita pronóstico.
  const plots = scenario.plots.filter((plot) => plot.status !== "harvested");
  const loading = plots.some(
    (plot) => entries[forecastKey(plot.coordinates)]?.loading,
  );

  return (
    <section className="space-y-6">
      <PageHeader
        title={t.modules.weather.name}
        description={t.weather.intro}
        aside={
          <>
            {plots.length > 0 && (
              <Button
                variant="primary"
                disabled={loading}
                onClick={() => refreshForecasts(scenario, true)}
              >
                {loading ? t.weather.updating : t.weather.refresh}
              </Button>
            )}
          </>
        }
      />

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
            {t.weather.alertRule
              .replace("{mm}", String(RAIN_ALERT.precipitationMm))
              .replace("{pct}", String(RAIN_ALERT.probabilityPct))}
          </p>
          <ul className="grid gap-4 min-[1400px]:grid-cols-2">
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
