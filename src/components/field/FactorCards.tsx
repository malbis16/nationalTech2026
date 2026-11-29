"use client";

import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";
import { addDays } from "@/domain/dates";
import type { Forecast } from "@/domain/models";
import { PRIORITY, type FactorName, type RankedPlot } from "@/domain/priority";
import { formatDay, formatNumber } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";

const ICONS: Record<FactorName, IconName> = {
  rain: "rain",
  wait: "clock",
  fit: "plot",
};

const BAR_PX = 58;

function Card({
  name,
  item,
  headline,
  children,
}: {
  name: FactorName;
  item: RankedPlot;
  headline: string;
  children: ReactNode;
}) {
  const { locale, t } = useLanguage();
  const { points, max } = item.factors[name];
  const n = (value: number) => formatNumber(value, locale);
  const fillColor = name === "rain" ? "bg-water" : "bg-growth";

  return (
    <li className="panel flex flex-col gap-4 p-5">
      <div className="flex items-center gap-3">
        <span
          className={`grid size-10 shrink-0 place-items-center rounded-lg text-surface ${fillColor}`}
        >
          <Icon name={ICONS[name]} className="size-5" />
        </span>
        <h3 className="font-semibold">{t.priorities.factors[name]}</h3>
      </div>
      <div>
        <p className="text-2xl font-semibold tracking-tight">{headline}</p>
        <p className="mt-1 text-sm text-muted">{t.priorities.why[name]}</p>
      </div>
      <div aria-hidden="true" className="flex h-32 items-center">
        {children}
      </div>
      <div className="mt-auto border-t border-line pt-4">
        <p className="flex items-baseline justify-between text-sm">
          <span className="text-muted">{t.priorities.adds}</span>
          <span>
            <span className="text-2xl font-semibold tabular-nums">
              {n(points)}
            </span>
            <span className="text-muted"> / {max}</span>
          </span>
        </p>
        <div
          aria-hidden="true"
          className="furrows mt-2 h-2.5 overflow-hidden rounded bg-surface-strong"
        >
          <div
            className={`h-full rounded ${fillColor}`}
            style={{ width: `${(points / max) * 100}%` }}
          />
        </div>
      </div>
    </li>
  );
}

/** Qué aporta cada factor al puntaje, dibujado. Los números repiten lo que muestra cada dibujo. */
export function FactorCards({
  item,
  forecast,
  today,
}: {
  item: RankedPlot;
  forecast: Forecast | null;
  today: string;
}) {
  const { locale, t } = useLanguage();
  const { rain, wait, fit } = item.factors;
  const n = (value: number) => formatNumber(value, locale);
  const round = (value: number) => n(Math.round(value * 10) / 10);

  const days = Array.from({ length: PRIORITY.rainWindowDays }, (_, offset) => {
    const date = addDays(today, offset);
    return { date, day: forecast?.days.find((d) => d.date === date) };
  });
  const maxRain = Math.max(
    1,
    ...days.map(({ day }) => day?.precipitationMm ?? 0),
  );
  const waited = Math.min(PRIORITY.waitCapDays, wait.value ?? 0);
  const fitPct = Math.round((fit.value ?? 0) * 100);
  const unknown = t.common.unknown;

  return (
    <ul className="grid gap-4 lg:grid-cols-3">
      <Card
        name="rain"
        item={item}
        headline={
          rain.value === null
            ? unknown
            : t.priorities.values.rain.replace("{value}", round(rain.value))
        }
      >
        <div className="grid h-full w-full grid-cols-3 gap-3 text-center text-xs text-muted">
          {days.map(({ date, day }) => (
            <div key={date} className="flex flex-col justify-end">
              <span className="font-medium text-foreground">
                {day?.precipitationMm == null
                  ? unknown
                  : `${n(day.precipitationMm)} mm`}
              </span>
              <span
                className="mx-auto mt-1 w-10 rounded-t bg-water"
                style={{
                  height: `${((day?.precipitationMm ?? 0) / maxRain) * BAR_PX}px`,
                }}
              />
              <span className="border-t border-control pt-1">
                {formatDay(date, locale)}
                {day?.precipitationProbabilityPct != null && (
                  <span className="block">
                    {n(day.precipitationProbabilityPct)} %
                  </span>
                )}
              </span>
            </div>
          ))}
        </div>
      </Card>

      <Card
        name="wait"
        item={item}
        headline={
          wait.value === null
            ? unknown
            : wait.value === 1
              ? t.priorities.oneDay
              : t.priorities.values.wait.replace("{value}", n(wait.value))
        }
      >
        <div className="grid w-full grid-cols-5 gap-2">
          {Array.from({ length: PRIORITY.waitCapDays }, (_, i) => (
            <span
              key={i}
              className={`grid h-11 place-items-center rounded text-sm tabular-nums ${
                i < waited
                  ? "bg-growth font-medium text-surface"
                  : "furrows bg-surface-strong text-muted"
              }`}
            >
              {i + 1 === PRIORITY.waitCapDays ? `${i + 1}+` : i + 1}
            </span>
          ))}
        </div>
      </Card>

      <Card
        name="fit"
        item={item}
        headline={
          fit.value === null
            ? unknown
            : t.priorities.values.fit.replace("{value}", n(fitPct))
        }
      >
        <div className="flex w-full items-center gap-5">
          <div className="furrows relative size-28 shrink-0 overflow-hidden rounded-lg border-2 border-control bg-surface-strong">
            <div
              className="absolute inset-x-0 bottom-0 bg-growth"
              style={{ height: `${fitPct}%` }}
            />
            <div className="crop-rows absolute inset-0" />
          </div>
          <p className="text-sm text-muted">
            <span className="block font-medium text-foreground">
              {round(item.plot.areaHa * (fit.value ?? 0))} ha
            </span>
            {t.priorities.ofArea.replace("{value}", n(item.plot.areaHa))}
          </p>
        </div>
      </Card>
    </ul>
  );
}
