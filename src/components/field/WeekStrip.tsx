"use client";

import { Icon } from "@/components/icons";
import { addDays } from "@/domain/dates";
import { PLAN_DAYS, type Plan } from "@/domain/planner";
import type { ForecastsByPlot } from "@/domain/priority";
import { rainLevel } from "@/domain/weather";
import { formatDay, formatNumber } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";

/** Semana del plan: hectáreas por jornada y la mayor lluvia prevista entre las parcelas indicadas. */
export function WeekStrip({
  plan,
  forecasts,
  plotIds,
  today,
}: {
  plan: Plan;
  forecasts: ForecastsByPlot;
  plotIds: string[];
  today: string;
}) {
  const { locale, t } = useLanguage();
  const n = (value: number) => formatNumber(value, locale);

  const days = Array.from({ length: PLAN_DAYS }, (_, offset) => {
    const date = addDays(today, offset);
    const weather = plotIds.flatMap(
      (id) => forecasts[id]?.days.find((d) => d.date === date) ?? [],
    );
    const rain = weather.flatMap((d) => d.precipitationMm ?? []);
    return {
      date,
      ha: plan.days.find((d) => d.date === date)?.totalHa ?? 0,
      // Con alguna parcela sin dato no se puede afirmar cuál es el máximo.
      rain:
        rain.length === plotIds.length && rain.length > 0
          ? Math.max(...rain)
          : null,
      alert: weather.some((d) => rainLevel(d) === "alert"),
    };
  });
  const maxHa = Math.max(1, ...days.map((d) => d.ha));
  const maxRain = Math.max(1, ...days.map((d) => d.rain ?? 0));

  return (
    // relative: contiene los textos solo para lectores de pantalla
    <div className="relative overflow-x-auto">
      <ol className="grid min-w-xl grid-cols-7 divide-x divide-line">
        {days.map((day) => (
          <li key={day.date} className="space-y-3 px-3 py-4">
            <p className="text-xs text-muted">{formatDay(day.date, locale)}</p>
            <div>
              <div className="flex h-16 items-end border-b border-control">
                <div
                  aria-hidden="true"
                  className="w-6 rounded-t bg-growth"
                  style={{ height: `${(day.ha / maxHa) * 100}%` }}
                />
              </div>
              <p className="mt-1 text-sm font-medium">
                <span className="sr-only">{t.planning.harvested}: </span>
                {day.ha > 0 ? (
                  <span className="font-mono">{n(day.ha)} ha</span>
                ) : (
                  <span className="font-normal text-muted">—</span>
                )}
              </p>
            </div>
            <div>
              <div
                aria-hidden="true"
                className="h-1.5 rounded bg-surface-strong"
              >
                <div
                  className="h-full rounded bg-water"
                  style={{ width: `${((day.rain ?? 0) / maxRain) * 100}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-muted">
                <span className="sr-only">{t.weather.columns.rain}: </span>
                {day.rain === null ? t.common.unknown : `${n(day.rain)} mm`}
              </p>
              {day.alert && (
                <p className="mt-1 inline-flex items-center gap-1 rounded bg-accent px-1.5 py-0.5 text-xs font-medium text-on-accent">
                  <Icon name="rain" className="size-3.5" />
                  {t.home.alert}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
