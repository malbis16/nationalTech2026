"use client";

import Link from "next/link";
import { useState } from "react";
import { FactorCards } from "@/components/field/FactorCards";
import { SatelliteMap } from "@/components/field/SatelliteMap";
import { ScoreMeter } from "@/components/field/ScoreMeter";
import { SimulatedBadge, StatusBadge } from "@/components/plots/badges";
import { StorageNotices } from "@/components/StorageNotices";
import { Notice, PageHeader } from "@/components/ui";
import { hasSimulatedData } from "@/domain/scenario";
import { PRIORITY, type FactorName, type RankedPlot } from "@/domain/priority";
import { fill, formatNumber } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";
import { usePlanning } from "@/services/usePlanning";

const FACTORS = Object.keys(PRIORITY.weights) as FactorName[];

function RankButton({
  item,
  position,
  selected,
  onSelect,
}: {
  item: RankedPlot;
  position: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const { locale, t } = useLanguage();

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`w-full space-y-3 rounded-[0.875rem] border p-4 text-left transition-colors ${
        selected
          ? "border-brand bg-surface ring-2 ring-brand"
          : "border-line bg-surface hover:border-control"
      }`}
    >
      <span className="flex items-center gap-3">
        <span
          className={`grid size-11 shrink-0 place-items-center rounded-lg text-xl font-semibold ${
            position === 1
              ? "bg-brand text-on-brand"
              : "bg-surface-strong text-foreground"
          }`}
        >
          {position}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold break-words">
            {item.plot.name}
          </span>
          <span className="block text-xs text-muted">
            {formatNumber(item.plot.areaHa, locale)} ha
          </span>
        </span>
        <span className="text-right leading-none">
          <span className="block text-3xl font-semibold tracking-tight tabular-nums">
            {formatNumber(item.score, locale)}
          </span>
          <span className="mt-1 block text-xs text-muted">
            {t.priorities.outOf}
          </span>
        </span>
      </span>
      <ScoreMeter factors={item.factors} detailed={false} />
    </button>
  );
}

/** Todos los valores en texto: es la versión comprobable de los dibujos. */
function PointsTable({ ranked }: { ranked: RankedPlot[] }) {
  const { locale, t } = useLanguage();
  const n = (value: number) => formatNumber(value, locale);

  return (
    <details className="panel px-5 py-4">
      <summary className="cursor-pointer font-semibold">
        {t.priorities.breakdown}
      </summary>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-md text-sm">
          <thead>
            <tr className="border-b border-line text-right">
              <th scope="col" className="py-2 pr-3 text-left font-medium">
                {t.priorities.plot}
              </th>
              {FACTORS.map((name) => (
                <th key={name} scope="col" className="py-2 pr-3 font-medium">
                  {t.priorities.factors[name]} ({PRIORITY.weights[name]})
                </th>
              ))}
              <th scope="col" className="py-2 font-medium">
                {t.priorities.points}
              </th>
            </tr>
          </thead>
          <tbody>
            {ranked.map(({ plot, factors, score }) => (
              <tr
                key={plot.id}
                className="border-b border-line text-right last:border-0"
              >
                <th scope="row" className="py-2 pr-3 text-left font-normal">
                  {plot.name}
                </th>
                {FACTORS.map((name) => (
                  <td key={name} className="py-2 pr-3">
                    {n(factors[name].points)}
                  </td>
                ))}
                <td className="py-2 font-semibold">{n(score)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export default function PrioritiesPage() {
  const { locale, t } = useLanguage();
  const planning = usePlanning();
  // Lo enfocado en el mapa; la explicación muestra la primera mientras no se elija otra.
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (!planning) return <p>{t.common.loading}</p>;
  const { scenario, forecasts, today } = planning;
  const { ranked, blocked } = planning.ranking;
  const index = Math.max(
    0,
    ranked.findIndex((item) => item.plot.id === selectedId),
  );
  const item = ranked.at(index);

  return (
    <section className="space-y-8">
      <PageHeader
        title={t.home.question}
        description={t.priorities.lead}
        aside={
          hasSimulatedData(scenario) && (
            <SimulatedBadge label={t.planning.simulatedData} />
          )
        }
      />
      <StorageNotices state={planning.state} />
      {planning.weatherLoading && (
        <p className="text-sm text-muted">{t.planning.weatherLoading}</p>
      )}
      {planning.weatherStale && <Notice>{t.weather.stale}</Notice>}

      {scenario.plots.length > 0 && (
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
          <SatelliteMap
            plots={scenario.plots}
            ranked={ranked}
            selectedId={selectedId}
            onSelect={setSelectedId}
            className="h-80 sm:h-[30rem]"
          />
          {ranked.length > 0 && (
            <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-1">
              {ranked.map((entry, i) => (
                <li key={entry.plot.id}>
                  <RankButton
                    item={entry}
                    position={i + 1}
                    selected={entry.plot.id === selectedId}
                    onSelect={() =>
                      setSelectedId(
                        entry.plot.id === selectedId ? null : entry.plot.id,
                      )
                    }
                  />
                </li>
              ))}
              {blocked.map((plot) => (
                <li
                  key={plot.id}
                  className="flex flex-wrap items-center gap-2 rounded-[0.875rem] border border-line px-4 py-3 text-sm"
                >
                  <span className="mr-auto min-w-0 flex-1 basis-40">
                    <span className="block font-medium break-words">
                      {plot.name}
                    </span>
                    <span className="block text-xs text-muted">
                      {t.priorities.notCompeting}. {t.priorities.blockedHint}
                    </span>
                  </span>
                  <StatusBadge status={plot.status} />
                </li>
              ))}
            </ol>
          )}
        </div>
      )}

      {item ? (
        <>
          <section aria-live="polite" className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">
                {fill(t.priorities.whyTitle, {
                  name: item.plot.name,
                  position: index + 1,
                })}
              </h2>
              <p className="mt-1 text-muted">
                {fill(t.priorities.sum, {
                  rain: formatNumber(item.factors.rain.points, locale),
                  wait: formatNumber(item.factors.wait.points, locale),
                  fit: formatNumber(item.factors.fit.points, locale),
                  score: formatNumber(item.score, locale),
                })}
              </p>
            </div>
            {item.missing.length > 0 && (
              <Notice>
                {fill(t.priorities.missing, {
                  factors: item.missing
                    .map((name) => t.priorities.factors[name])
                    .join(", "),
                })}
              </Notice>
            )}
            <FactorCards
              item={item}
              forecast={forecasts[item.plot.id] ?? null}
              today={today}
            />
          </section>
          <PointsTable ranked={ranked} />
        </>
      ) : (
        <p className="panel p-6 text-muted">
          {t.planning.noEnabled}{" "}
          <Link href="/parcelas" className="text-brand underline">
            {t.modules.plots.name}
          </Link>
        </p>
      )}

      <section className="max-w-3xl space-y-2 text-sm">
          <h2 className="font-semibold">{t.priorities.methodTitle}</h2>
          <p className="text-muted">
            {fill(t.priorities.intro, {
              rain: PRIORITY.weights.rain,
              wait: PRIORITY.weights.wait,
              fit: PRIORITY.weights.fit,
              days: PRIORITY.rainWindowDays,
              mm: PRIORITY.rainCapMm,
              cap: PRIORITY.waitCapDays,
            })}
          </p>
      </section>
    </section>
  );
}
