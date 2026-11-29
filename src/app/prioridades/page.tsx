"use client";

import Link from "next/link";
import { FieldMap } from "@/components/field/FieldMap";
import { ScoreMeter } from "@/components/field/ScoreMeter";
import { SimulatedBadge, StatusBadge } from "@/components/plots/badges";
import { StorageNotices } from "@/components/StorageNotices";
import { Notice, PageHeader } from "@/components/ui";
import { PRIORITY, type RankedPlot } from "@/domain/priority";
import { fill, formatNumber } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";
import { usePlanning } from "@/services/usePlanning";

function RankedRow({ item, position }: { item: RankedPlot; position: number }) {
  const { locale, t } = useLanguage();
  const { plot, factors, score } = item;

  return (
    <li className="space-y-4 px-5 py-6 sm:px-6">
      <div className="flex items-start gap-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-header font-mono text-sm font-medium text-header-strong">
          {position}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold tracking-tight break-words">
            {plot.name}
          </h2>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-muted">
              {formatNumber(plot.areaHa, locale)} ha
            </span>
            <StatusBadge status={plot.status} />
            {plot.origin === "simulated" && <SimulatedBadge />}
          </div>
        </div>
        <p className="text-right leading-none">
          <span className="tabular-nums text-4xl font-medium tracking-tight">
            {formatNumber(score, locale)}
          </span>
          <span className="mt-1.5 block text-xs text-muted">
            {t.priorities.outOf}
          </span>
        </p>
      </div>
      <ScoreMeter factors={factors} />
      {item.missing.length > 0 && (
        <Notice>
          {fill(t.priorities.missing, {
            factors: item.missing
              .map((name) => t.priorities.factors[name])
              .join(", "),
          })}
        </Notice>
      )}
    </li>
  );
}

export default function PrioritiesPage() {
  const { t } = useLanguage();
  const planning = usePlanning();

  if (!planning) return <p>{t.common.loading}</p>;
  const { ranked, blocked } = planning.ranking;

  return (
    <section className="space-y-6">
      <PageHeader
        title={t.modules.priorities.name}
        description={t.priorities.lead}
      />
      <StorageNotices state={planning.state} />
      {planning.weatherLoading && (
        <p className="text-sm text-muted">{t.planning.weatherLoading}</p>
      )}
      {planning.weatherStale && <Notice>{t.weather.stale}</Notice>}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        {ranked.length === 0 ? (
          <p className="panel p-6 text-muted">
            {t.planning.noEnabled}{" "}
            <Link href="/parcelas" className="text-brand underline">
              {t.modules.plots.name}
            </Link>
          </p>
        ) : (
          <ol className="panel divide-y divide-line">
            {ranked.map((item, index) => (
              <RankedRow
                key={item.plot.id}
                item={item}
                position={index + 1}
              />
            ))}
          </ol>
        )}

        <div className="space-y-6">
          <FieldMap
            plots={planning.scenario.plots}
            positions={Object.fromEntries(
              ranked.map((item, i) => [item.plot.id, i + 1]),
            )}
          />
          <section className="space-y-2 text-sm">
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
          {blocked.length > 0 && (
            <section className="space-y-2 text-sm">
              <h2 className="font-semibold">{t.priorities.blockedTitle}</h2>
              <p className="text-muted">{t.priorities.blockedHint}</p>
              <ul className="divide-y divide-line border-y border-line">
                {blocked.map((plot) => (
                  <li
                    key={plot.id}
                    className="flex flex-wrap items-center gap-2 py-3"
                  >
                    <span className="mr-auto font-medium">{plot.name}</span>
                    <StatusBadge status={plot.status} />
                    {plot.origin === "simulated" && <SimulatedBadge />}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </section>
  );
}
