"use client";

import { useId } from "react";
import { Badge, Notice } from "@/components/ui";
import type { Scenario } from "@/domain/models";
import type { Plan, PlanDay } from "@/domain/planner";
import type { ForecastsByPlot } from "@/domain/priority";
import { harvestCapacity } from "@/domain/scenario";
import { rainLevel } from "@/domain/weather";
import { fill, formatDay, formatNumber } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";
import { conflictText } from "./conflictText";

function DayCard({
  day,
  index,
  scenario,
  forecasts,
}: {
  day: PlanDay;
  index: number;
  scenario: Scenario;
  forecasts: ForecastsByPlot;
}) {
  const { locale, t } = useLanguage();
  const n = (value: number) => formatNumber(value, locale);
  const { transportTPerDay, millReceptionTPerDay } = scenario.logistics;
  const plotIds = [...new Set(day.assignments.map((a) => a.plotId))];

  const totals: [string, string][] = [
    [
      t.planning.harvested,
      `${n(day.totalHa)} / ${n(harvestCapacity(scenario).availableHaPerDay)} ha`,
    ],
    ...(
      [
        [t.planning.transport, transportTPerDay],
        [t.planning.reception, millReceptionTPerDay],
      ] as const
    ).map(([label, limit]): [string, string] => [
      label,
      `${n(day.knownTonnes)} / ${limit === null ? t.resources.notDeclared : n(limit)} t`,
    ]),
  ];

  return (
    <li className="space-y-3 rounded-lg border border-line bg-surface p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <h4 className="mr-auto font-semibold">
          {fill(t.planning.day, { number: index + 1 })} ·{" "}
          {formatDay(day.date, locale)}
        </h4>
        {day.limitedBy.map((limit) => (
          <Badge key={limit} tone="warning" icon="warning">
            {t.planning.limitedBy[limit]}
          </Badge>
        ))}
      </div>

      <ul className="space-y-2 text-sm">
        {plotIds.map((plotId) => {
          const weather = forecasts[plotId]?.days.find(
            (d) => d.date === day.date,
          );
          const level = weather ? rainLevel(weather) : "unknown";
          return (
            <li key={plotId} className="border-t border-line pt-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">
                  {scenario.plots.find((p) => p.id === plotId)?.name}
                </span>
                {level !== "none" && (
                  <Badge
                    tone={level === "alert" ? "warning" : "neutral"}
                    icon={level === "alert" ? "rain" : "question"}
                  >
                    {t.planning.weather[level]}
                  </Badge>
                )}
              </div>
              <ul className="mt-1 text-muted">
                {day.assignments
                  .filter((a) => a.plotId === plotId)
                  .map((a) => (
                    <li key={a.machineId}>
                      {scenario.machines.find((m) => m.id === a.machineId)?.name}
                      : {n(a.ha)} ha ·{" "}
                      {a.tonnes === null
                        ? t.planning.tonnesUnknown
                        : `${n(a.tonnes)} t`}
                    </li>
                  ))}
              </ul>
            </li>
          );
        })}
      </ul>

      <dl className="grid grid-cols-3 gap-2 border-t border-line pt-3 text-sm">
        {totals.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      {day.hasUnknownTonnes && <Notice>{t.planning.unverified}</Notice>}
    </li>
  );
}

export function PlanView({
  plan,
  scenario,
  forecasts,
}: {
  plan: Plan;
  scenario: Scenario;
  forecasts: ForecastsByPlot;
}) {
  const { locale, t } = useLanguage();
  const n = (value: number) => formatNumber(value, locale);
  const id = useId();
  const plannedHa = plan.days.reduce((sum, day) => sum + day.totalHa, 0);
  const pendingHa = plan.pending.reduce((sum, item) => sum + item.ha, 0);

  return (
    <div className="space-y-6">
      <dl className="grid gap-3 sm:grid-cols-3">
        {[
          [t.planning.summary.days, n(plan.days.length)],
          [t.planning.summary.planned, `${n(plannedHa)} ha`],
          [t.planning.summary.pending, `${n(pendingHa)} ha`],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-lg border border-line bg-surface p-3 shadow-sm"
          >
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="text-lg font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      {plan.conflicts.length > 0 && (
        <section aria-labelledby={`${id}-conflicts`} className="space-y-2">
          <h3 id={`${id}-conflicts`} className="font-semibold">
            {t.planning.conflictsTitle}
          </h3>
          <ul className="list-disc space-y-1 rounded-md border-l-4 border-accent bg-warning-surface py-3 pr-3 pl-8 text-sm">
            {plan.conflicts.map((conflict) => (
              <li key={JSON.stringify(conflict)}>
                {conflictText(conflict, scenario, t, locale)}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby={`${id}-days`} className="space-y-3">
        <h3 id={`${id}-days`} className="font-semibold">
          {t.planning.daysTitle}
        </h3>
        {plan.days.length === 0 ? (
          <p className="text-muted">{t.planning.noDays}</p>
        ) : (
          <ol className="grid gap-4 lg:grid-cols-2">
            {plan.days.map((day, index) => (
              <DayCard
                key={day.date}
                day={day}
                index={index}
                scenario={scenario}
                forecasts={forecasts}
              />
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
