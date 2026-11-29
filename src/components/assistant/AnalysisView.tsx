"use client";

import { conflictText } from "@/components/planning/conflictText";
import { PlanView } from "@/components/planning/PlanView";
import { Badge, Notice } from "@/components/ui";
import {
  applyChanges,
  planMetrics,
  type Alternative,
  type AlternativeMetrics,
} from "@/domain/assistant/alternatives";
import {
  showNames,
  type Aliases,
  type AssistantRequest,
} from "@/domain/assistant/request";
import type { Change } from "@/domain/assistant/response";
import type { AssistantResult } from "@/domain/assistant/run";
import type { Scenario } from "@/domain/models";
import { buildPlan } from "@/domain/planner";
import { rankPlots } from "@/domain/priority";
import type { Dictionary, Locale } from "@/i18n";
import { fill, formatDay, formatNumber } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";

type Success = Extract<AssistantResult, { ok: true }>;

function changeText(
  change: Change,
  aliases: Aliases,
  t: Dictionary,
  locale: Locale,
): string {
  const texts = t.assistant.changes;
  const name = (id: string) => aliases[id] ?? id;
  const tonnes = formatNumber(change.tonnesPerDay ?? 0, locale);
  switch (change.type) {
    case "plot_order":
      return fill(texts.plot_order, {
        plots: (change.plotIds ?? []).map(name).join(" → "),
      });
    case "skip_dates":
      return fill(texts.skip_dates, {
        dates: (change.dates ?? []).map((d) => formatDay(d, locale)).join("; "),
      });
    case "machine_unavailable":
      return fill(texts.machine_unavailable, {
        machine: name(change.machineId ?? ""),
      });
    default:
      return fill(texts[change.type], { tonnes });
  }
}

function AlternativeCard({
  alternative,
  base,
  aliases,
  scenario,
  request,
  lang,
}: {
  alternative: Alternative;
  base: AlternativeMetrics;
  aliases: Aliases;
  scenario: Scenario;
  request: AssistantRequest;
  lang: Locale;
}) {
  const { locale, t } = useLanguage();
  const { metrics } = alternative;
  const n = (value: number) => formatNumber(value, locale);
  const day = (date: string | null) => (date ? formatDay(date, locale) : "—");
  const labels = t.assistant.metrics;
  const rows: [string, string, string][] = [
    [labels.workdays, n(base.workdays), n(metrics.workdays)],
    [labels.lastDate, day(base.lastDate), day(metrics.lastDate)],
    [labels.plannedHa, `${n(base.plannedHa)} ha`, `${n(metrics.plannedHa)} ha`],
    [labels.pendingHa, `${n(base.pendingHa)} ha`, `${n(metrics.pendingHa)} ha`],
    [labels.rainAlertDays, n(base.rainAlertDays), n(metrics.rainAlertDays)],
  ];
  const same = rows.every(([, before, after]) => before === after);

  return (
    <li className="space-y-3 rounded-lg border border-line bg-surface p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <h4 lang={lang} className="mr-auto font-semibold">
          {showNames(alternative.title, aliases)}
        </h4>
        {alternative.hypothetical && (
          <Badge tone="outline" icon="question">
            {t.assistant.hypothetical}
          </Badge>
        )}
      </div>
      <p lang={lang} className="text-sm">
        {showNames(alternative.rationale, aliases)}
      </p>
      <ul className="list-disc pl-5 text-sm">
        {alternative.changes.map((change) => (
          <li key={JSON.stringify(change)}>
            {changeText(change, aliases, t, locale)}
          </li>
        ))}
      </ul>
      <table className="w-full text-sm">
        <caption className="pb-1 text-left text-xs text-muted">
          {t.assistant.calculated}
        </caption>
        <thead>
          <tr className="border-b border-line text-left text-xs text-muted">
            <th scope="col" className="py-1 pr-2 font-medium">
              {t.assistant.metric}
            </th>
            <th scope="col" className="py-1 pr-2 font-medium">
              {t.assistant.basePlan}
            </th>
            <th scope="col" className="py-1 font-medium">
              {t.assistant.alternative}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, before, after]) => (
            <tr key={label} className="border-b border-line last:border-0">
              <th scope="row" className="py-1 pr-2 text-left font-normal">
                {label}
              </th>
              <td className="py-1 pr-2">{before}</td>
              <td className={before === after ? "py-1" : "py-1 font-semibold"}>
                {after}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {same && <p className="text-sm text-muted">{t.assistant.sameMetrics}</p>}
      <details>
        <summary className="min-h-11 cursor-pointer py-2 text-sm text-brand underline sm:min-h-0">
          {t.assistant.showPlan}
        </summary>
        <div className="pt-3">
          <PlanView
            plan={alternative.plan}
            scenario={scenario}
            forecasts={request.forecasts}
          />
        </div>
      </details>
    </li>
  );
}

export function AnalysisView({
  result,
  request,
  aliases,
}: {
  result: Success;
  request: AssistantRequest;
  aliases: Aliases;
}) {
  const { locale, t } = useLanguage();
  const { analysis, meta } = result;
  const lang = request.locale;

  if (!analysis.inScope) return <Notice>{t.assistant.outOfScope}</Notice>;

  // Los datos analizados con sus nombres reales: solo se reponen en el navegador.
  const scenario: Scenario = {
    ...request.scenario,
    plots: request.scenario.plots.map((p) => ({ ...p, name: aliases[p.id] })),
    machines: request.scenario.machines.map((m) => ({
      ...m,
      name: aliases[m.id],
    })),
  };
  const { ranked } = rankPlots(scenario, request.forecasts, request.today);
  const base = buildPlan(scenario, ranked, request.forecasts, request.today);
  const baseMetrics = planMetrics(base);
  const ai = (text: string) => showNames(text, aliases);

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold">{t.assistant.analysisTitle}</h3>
          <Badge tone="outline" icon="spark">
            {t.assistant.generated}
          </Badge>
        </div>
        <p className="text-sm text-muted">{t.assistant.generatedHint}</p>
        {result.unverifiedNumbers.length > 0 && (
          <Notice>
            {fill(t.assistant.unverifiedNumbers, {
              numbers: result.unverifiedNumbers.join("; "),
            })}
          </Notice>
        )}
        <div
          lang={lang}
          className="space-y-2 rounded-lg border border-line bg-surface p-4 shadow-sm"
        >
          {analysis.answer && (
            <p className="font-medium">{ai(analysis.answer)}</p>
          )}
          <p>{ai(analysis.summary)}</p>
        </div>
      </section>

      {analysis.priorities.length > 0 && (
        <section className="space-y-2">
          <h3 className="font-semibold">{t.assistant.prioritiesTitle}</h3>
          <dl className="space-y-2 text-sm">
            {analysis.priorities.map((item) => (
              <div key={item.plotId}>
                <dt className="font-medium">{aliases[item.plotId]}</dt>
                <dd lang={lang}>{ai(item.explanation)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {analysis.conflicts.length > 0 && (
        <section className="space-y-2">
          <h3 className="font-semibold">{t.assistant.conflictsTitle}</h3>
          <ul className="space-y-2 text-sm">
            {analysis.conflicts.map((item, index) => (
              <li
                key={index}
                className="space-y-1 rounded-md border-l-4 border-accent bg-warning-surface p-3"
              >
                {base.conflicts
                  .filter((conflict) => conflict.type === item.type)
                  .map((conflict) => (
                    <p key={JSON.stringify(conflict)} className="font-medium">
                      {conflictText(conflict, scenario, t, locale)}
                    </p>
                  ))}
                <p>
                  <span className="text-muted">
                    {t.assistant.interpretation}:{" "}
                  </span>
                  <span lang={lang}>{ai(item.explanation)}</span>
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-2">
        <h3 className="font-semibold">{t.assistant.alternativesTitle}</h3>
        <p className="text-sm text-muted">{t.assistant.alternativesHint}</p>
        {result.droppedAlternatives > 0 && (
          <Notice>
            {fill(t.assistant.dropped, { count: result.droppedAlternatives })}
          </Notice>
        )}
        {result.alternatives.length === 0 ? (
          <p className="text-sm">{t.assistant.noAlternatives}</p>
        ) : (
          <ul className="space-y-4">
            {result.alternatives.map((alternative, index) => (
              <AlternativeCard
                key={index}
                alternative={alternative}
                base={baseMetrics}
                aliases={aliases}
                scenario={
                  applyChanges(
                    alternative.changes,
                    scenario,
                    ranked,
                    request.today,
                  )?.scenario ?? scenario
                }
                request={request}
                lang={lang}
              />
            ))}
          </ul>
        )}
      </section>

      {analysis.uncertainties.length > 0 && (
        <section className="space-y-2">
          <h3 className="font-semibold">{t.assistant.uncertaintiesTitle}</h3>
          <ul lang={lang} className="list-disc space-y-1 pl-5 text-sm">
            {analysis.uncertainties.map((text, index) => (
              <li key={index}>{ai(text)}</li>
            ))}
          </ul>
        </section>
      )}

      <p className="border-t border-line pt-3 text-xs text-muted">
        {fill(t.assistant.meta, {
          model: meta.model ?? "—",
          seconds: formatNumber(Math.round(meta.latencyMs / 100) / 10, locale),
          tokens: formatNumber(meta.tokens, locale),
          attempts: meta.attempts,
        })}
      </p>
    </div>
  );
}
