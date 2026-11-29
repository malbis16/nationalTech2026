"use client";

import Link from "next/link";
import { useState } from "react";
import { FurrowField, Logo } from "@/components/Brand";
import { DemoLoader } from "@/components/DemoLoader";
import { SatelliteMap } from "@/components/field/SatelliteMap";
import { ScoreMeter } from "@/components/field/ScoreMeter";
import { WeekStrip } from "@/components/field/WeekStrip";
import { Icon } from "@/components/icons";
import { conflictText } from "@/components/planning/conflictText";
import { SimulatedBadge } from "@/components/plots/badges";
import { StorageNotices } from "@/components/StorageNotices";
import { Notice, PageHeader } from "@/components/ui";
import { harvestCapacity, hasSimulatedData } from "@/domain/scenario";
import { fill, formatNumber } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";
import { usePlanning } from "@/services/usePlanning";

const MAX_CONFLICTS = 4;

export default function HomePage() {
  const { locale, t } = useLanguage();
  const planning = usePlanning();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (!planning) return <p>{t.common.loading}</p>;
  const { scenario, ranking, plan, forecasts, today } = planning;
  const n = (value: number) => formatNumber(value, locale);
  const [top, ...others] = ranking.ranked;
  const capacity = harvestCapacity(scenario);

  if (scenario.plots.length === 0) {
    return (
      <section className="space-y-8">
        <StorageNotices state={planning.state} />
        <div className="field-cover relative overflow-hidden rounded-2xl px-6 py-12 sm:px-10 sm:py-20">
          <FurrowField className="absolute inset-y-0 right-0 hidden h-full w-1/3 xl:block" />
          <span className="relative mb-8 block w-64 rounded-xl bg-header-strong px-4 py-3 sm:w-80 lg:hidden">
            <Logo className="h-auto w-full" />
          </span>
          <h1 className="relative max-w-xl text-3xl font-semibold tracking-tight text-balance text-header-strong sm:text-4xl">
            {t.home.question}
          </h1>
          <p className="mt-4 max-w-lg text-header-foreground">
            {t.home.welcome}
          </p>
          <div className="relative mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/parcelas"
              className="inline-flex min-h-11 items-center rounded-lg bg-header-foreground px-4 text-sm font-medium text-header"
            >
              {t.plots.add}
            </Link>
            <div className="text-header-strong">
              <DemoLoader scenario={scenario} onLoaded={() => {}} />
            </div>
            <Link
              href="/manual"
              className="inline-flex min-h-11 items-center text-sm text-header-strong underline underline-offset-4"
            >
              {t.nav.manual}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-8">
      <PageHeader
        title={t.home.question}
        aside={
          hasSimulatedData(scenario) && (
            <SimulatedBadge label={t.planning.simulatedData} />
          )
        }
      />
      <StorageNotices state={planning.state} />
      {planning.weatherStale && <Notice>{t.weather.stale}</Notice>}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        {top ? (
          <div className="panel flex flex-col gap-6 p-6 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm text-muted">{t.home.first}</p>
                <p className="mt-1 text-3xl font-semibold tracking-tight break-words">
                  {top.plot.name}
                </p>
                <p className="mt-1 font-mono text-xs text-muted">
                  {n(top.plot.areaHa)} ha · {top.plot.coordinates.latitude},{" "}
                  {top.plot.coordinates.longitude}
                </p>
              </div>
              <p className="leading-none">
                <span className="tabular-nums text-5xl font-medium tracking-tight">
                  {n(top.score)}
                </span>
                <span className="mt-2 block text-xs text-muted">
                  {t.priorities.outOf}
                </span>
              </p>
            </div>
            <ScoreMeter factors={top.factors} />
            {planning.weatherLoading && (
              <p className="text-sm text-muted">{t.planning.weatherLoading}</p>
            )}
            {others.length > 0 && (
              <ol
                start={2}
                className="divide-y divide-line border-y border-line"
              >
                {others.slice(0, 4).map((item, index) => (
                  <li
                    key={item.plot.id}
                    className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-3 py-3 text-sm sm:grid-cols-[1.5rem_minmax(0,1fr)_minmax(0,1fr)_3rem]"
                  >
                    <span className="font-mono text-muted">{index + 2}</span>
                    <span className="truncate font-medium">
                      {item.plot.name}
                    </span>
                    <span className="hidden sm:block">
                      <ScoreMeter factors={item.factors} detailed={false} />
                    </span>
                    <span className="text-right font-mono">
                      {n(item.score)}
                    </span>
                  </li>
                ))}
              </ol>
            )}
            <Link
              href="/prioridades"
              className="mt-auto inline-flex items-center gap-1.5 self-start text-sm font-medium text-brand underline-offset-4 hover:underline"
            >
              {t.home.seePriorities}
              <Icon name="arrow" />
            </Link>
          </div>
        ) : (
          <div className="panel p-6 sm:p-8">
            <p>
              {t.planning.noEnabled}{" "}
              <Link href="/parcelas" className="text-brand underline">
                {t.modules.plots.name}
              </Link>
            </p>
          </div>
        )}
        <SatelliteMap
          plots={scenario.plots}
          ranked={ranking.ranked}
          selectedId={selectedId}
          onSelect={setSelectedId}
          className="h-80 xl:h-96"
        />
      </div>

      {top && (
        <div className="panel">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-line px-5 py-4">
            <h2 className="font-semibold">{t.home.week}</h2>
            <p className="text-sm text-muted">
              {fill(t.home.weekSummary, {
                days: n(plan.days.length),
                planned: n(plan.days.reduce((sum, d) => sum + d.totalHa, 0)),
                capacity: n(capacity.availableHaPerDay),
              })}
            </p>
          </div>
          <WeekStrip
            plan={plan}
            forecasts={forecasts}
            plotIds={ranking.ranked.map((item) => item.plot.id)}
            today={today}
          />
          <p className="border-t border-line px-5 py-3 text-xs text-muted">
            {t.home.weekNote}
          </p>
        </div>
      )}

      {plan.conflicts.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-semibold">{t.home.attention}</h2>
          <ul className="divide-y divide-line border-y border-line text-sm">
            {plan.conflicts.slice(0, MAX_CONFLICTS).map((conflict) => (
              <li key={JSON.stringify(conflict)} className="flex gap-3 py-3">
                <Icon name="warning" className="mt-0.5 size-4 text-warning" />
                {conflictText(conflict, scenario, t, locale)}
              </li>
            ))}
          </ul>
          <Link
            href="/planificacion"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand underline-offset-4 hover:underline"
          >
            {fill(t.home.seePlan, { count: plan.conflicts.length })}
            <Icon name="arrow" />
          </Link>
        </div>
      )}
    </section>
  );
}
