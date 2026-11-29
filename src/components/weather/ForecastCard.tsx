"use client";

import { SimulatedBadge, StatusBadge } from "@/components/plots/badges";
import { Badge, Notice } from "@/components/ui";
import { useNow } from "@/components/useNow";
import { todayInBolivia } from "@/domain/dates";
import type { Plot } from "@/domain/models";
import { isStale, rainLevel, upcomingDays } from "@/domain/weather";
import { formatDateTime, formatDay, formatNumber } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";
import type { ForecastEntry } from "@/services/forecastStore";

export function ForecastCard({
  plot,
  entry,
}: {
  plot: Plot;
  entry: ForecastEntry | undefined;
}) {
  const { locale, t } = useLanguage();
  const now = useNow();
  const forecast = entry?.forecast ?? null;
  const days = forecast
    ? upcomingDays(forecast, todayInBolivia(new Date(now)))
    : [];

  const value = (n: number | null) =>
    n === null ? t.common.unknown : formatNumber(n, locale);

  const maxRain = Math.max(1, ...days.map((d) => d.precipitationMm ?? 0));

  return (
    <li className="space-y-3 panel p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto font-semibold break-words">{plot.name}</h2>
        <StatusBadge status={plot.status} />
        {plot.origin === "simulated" && (
          <SimulatedBadge label={t.weather.simulatedPlot} />
        )}
      </div>

      {entry?.error && (
        <Notice>
          {t.weather.errors[entry.error]}{" "}
          {forecast ? t.weather.showingSaved : t.weather.noData}
        </Notice>
      )}
      {forecast && isStale(forecast, now) && (
        <Notice>{t.weather.stale}</Notice>
      )}
      {!forecast && !entry?.error && (
        <p className="text-sm text-muted">{t.common.loading}</p>
      )}
      {forecast && days.length === 0 && (
        <p className="text-sm">{t.weather.noUpcomingDays}</p>
      )}

      {forecast && days.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">
              {t.weather.tableCaption}: {plot.name}
            </caption>
            <thead className="text-left text-xs text-muted">
              <tr>
                <th scope="col" className="py-1 pr-3 font-normal">
                  {t.weather.columns.day}
                </th>
                <th scope="col" className="py-1 pr-3 text-right font-normal">
                  {t.weather.columns.rain}
                </th>
                <th scope="col" className="py-1 pr-3 text-right font-normal">
                  {t.weather.columns.probability}
                </th>
                <th scope="col" className="py-1 pr-3 text-right font-normal">
                  {t.weather.columns.temperature}
                </th>
                <th scope="col" className="py-1 text-right font-normal">
                  {t.weather.columns.wind}
                </th>
              </tr>
            </thead>
            <tbody>
              {days.map((day) => {
                const level = rainLevel(day);
                return (
                  <tr key={day.date} className="border-t border-line">
                    <th
                      scope="row"
                      className="py-1.5 pr-3 text-left font-normal whitespace-nowrap"
                    >
                      {formatDay(day.date, locale)}
                      {level !== "none" && (
                        <span className="mt-0.5 block sm:mt-0 sm:ml-2 sm:inline">
                          <Badge
                            tone={level === "alert" ? "warning" : "neutral"}
                            icon={level === "alert" ? "rain" : "question"}
                          >
                            {t.weather.rain[level]}
                          </Badge>
                        </span>
                      )}
                    </th>
                    <td className="py-1.5 pr-3 text-right">
                      <span className="flex items-center justify-end gap-2">
                        <span
                          aria-hidden="true"
                          className="hidden h-1.5 w-14 rounded bg-surface-strong sm:block"
                        >
                          <span
                            className="block h-full rounded bg-water"
                            style={{
                              width: `${((day.precipitationMm ?? 0) / maxRain) * 100}%`,
                            }}
                          />
                        </span>
                        <span className="min-w-9">{value(day.precipitationMm)}</span>
                      </span>
                    </td>
                    <td className="py-1.5 pr-3 text-right tabular-nums">
                      {value(day.precipitationProbabilityPct)}
                    </td>
                    <td className="py-1.5 pr-3 text-right tabular-nums">
                      {value(day.temperatureMaxC)}
                    </td>
                    <td className="py-1.5 text-right tabular-nums">
                      {value(day.windSpeedMaxKmh)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {forecast && (
        <p className="text-xs text-muted">
          {t.weather.source}:{" "}
          {forecast.source === "open-meteo" ? (
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              Open-Meteo (CC BY 4.0)
            </a>
          ) : (
            t.origin.simulated
          )}
          {" · "}
          {t.weather.fetchedAt}: {formatDateTime(forecast.fetchedAt, locale)}
          {entry?.loading && ` · ${t.weather.updating}`}
        </p>
      )}
    </li>
  );
}
