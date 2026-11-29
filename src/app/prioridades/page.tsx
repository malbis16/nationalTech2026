"use client";

import Link from "next/link";
import { SimulatedBadge, StatusBadge } from "@/components/plots/badges";
import { StorageNotices } from "@/components/StorageNotices";
import { Notice } from "@/components/ui";
import {
  PRIORITY,
  type FactorName,
  type RankedPlot,
} from "@/domain/priority";
import { fill, formatNumber } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";
import { usePlanning } from "@/services/usePlanning";

const FACTORS = Object.keys(PRIORITY.weights) as FactorName[];

function RankedCard({ item, position }: { item: RankedPlot; position: number }) {
  const { locale, t } = useLanguage();
  const { plot, factors, score } = item;

  function factorValue(name: FactorName) {
    const { value } = factors[name];
    if (value === null) return t.common.unknown;
    return fill(t.priorities.values[name], {
      value: formatNumber(
        name === "fit" ? Math.round(value * 100) : Math.round(value * 10) / 10,
        locale,
      ),
    });
  }

  return (
    <li className="space-y-3 rounded-lg border border-line bg-surface p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="mr-auto font-semibold break-words">
          {position}. {plot.name}
        </h3>
        <StatusBadge status={plot.status} />
        {plot.origin === "simulated" && <SimulatedBadge />}
      </div>
      <p>
        <span className="text-2xl font-semibold">
          {formatNumber(score, locale)}
        </span>{" "}
        <span className="text-sm text-muted">{t.priorities.outOf}</span>
      </p>
      <table className="w-full text-sm">
        <caption className="sr-only">
          {t.priorities.breakdown}: {plot.name}
        </caption>
        <thead className="text-left text-xs text-muted">
          <tr>
            <th scope="col" className="py-1 pr-3 font-normal">
              {t.priorities.factor}
            </th>
            <th scope="col" className="py-1 pr-3 font-normal">
              {t.priorities.value}
            </th>
            <th scope="col" className="py-1 text-right font-normal">
              {t.priorities.points}
            </th>
          </tr>
        </thead>
        <tbody>
          {FACTORS.map((name) => (
            <tr key={name} className="border-t border-line">
              <th scope="row" className="py-1.5 pr-3 text-left font-normal">
                {t.priorities.factors[name]}
              </th>
              <td className="py-1.5 pr-3">{factorValue(name)}</td>
              <td className="py-1.5 text-right whitespace-nowrap tabular-nums">
                {formatNumber(factors[name].points, locale)} /{" "}
                {factors[name].max}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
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
    <section aria-labelledby="priorities-title" className="space-y-5">
      <h2 id="priorities-title" className="text-lg font-semibold">
        {t.modules.priorities.name}
      </h2>
      <StorageNotices state={planning.state} />
      <p className="text-sm text-muted">
        {fill(t.priorities.intro, {
          rain: PRIORITY.weights.rain,
          wait: PRIORITY.weights.wait,
          fit: PRIORITY.weights.fit,
          days: PRIORITY.rainWindowDays,
          mm: PRIORITY.rainCapMm,
          cap: PRIORITY.waitCapDays,
        })}
      </p>
      {planning.weatherLoading && (
        <p className="text-sm text-muted">{t.planning.weatherLoading}</p>
      )}
      {planning.weatherStale && <Notice>{t.weather.stale}</Notice>}

      {ranked.length === 0 ? (
        <p className="text-muted">
          {t.planning.noEnabled}{" "}
          <Link href="/parcelas" className="text-brand underline">
            {t.modules.plots.name}
          </Link>
        </p>
      ) : (
        <ol className="grid gap-4 lg:grid-cols-2">
          {ranked.map((item, index) => (
            <RankedCard
              key={item.plot.id}
              item={item}
              position={index + 1}
            />
          ))}
        </ol>
      )}

      {blocked.length > 0 && (
        <section aria-labelledby="blocked-title" className="space-y-2">
          <h3 id="blocked-title" className="font-semibold">
            {t.priorities.blockedTitle}
          </h3>
          <p className="text-sm text-muted">{t.priorities.blockedHint}</p>
          <ul className="space-y-2">
            {blocked.map((plot) => (
              <li
                key={plot.id}
                className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-surface px-4 py-3"
              >
                <span className="mr-auto">{plot.name}</span>
                <StatusBadge status={plot.status} />
                {plot.origin === "simulated" && <SimulatedBadge />}
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}
