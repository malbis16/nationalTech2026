"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AlternativeList } from "@/components/assistant/AnalysisView";
import { ComparisonTable } from "@/components/comparison/ComparisonTable";
import { DecisionPanel } from "@/components/comparison/DecisionPanel";
import { SimulatedBadge } from "@/components/plots/badges";
import { StorageNotices } from "@/components/StorageNotices";
import { Badge, Button, Notice } from "@/components/ui";
import { planMetrics } from "@/domain/assistant/alternatives";
import { restoreNames } from "@/domain/assistant/request";
import { compareModes } from "@/domain/comparison";
import { buildPlan } from "@/domain/planner";
import { rankPlots } from "@/domain/priority";
import { hasSimulatedData } from "@/domain/scenario";
import { fill, formatNumber } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useAssistant } from "@/services/useAssistant";

export default function ComparisonPage() {
  const { locale, t } = useLanguage();
  const assistant = useAssistant("");
  const [rulesMs, setRulesMs] = useState<number | null>(null);

  // Los dos modos parten de la misma copia de los datos.
  const snapshot = assistant?.outcome ?? assistant?.current;
  const request = snapshot?.request;
  const aliases = snapshot?.aliases;
  const modeA = useMemo(() => {
    if (!request || !aliases) return null;
    const scenario = restoreNames(request, aliases);
    const ranking = rankPlots(scenario, request.forecasts, request.today);
    const plan = buildPlan(
      scenario,
      ranking.ranked,
      request.forecasts,
      request.today,
    );
    return { scenario, ranking, plan };
  }, [request, aliases]);

  if (!assistant || !request || !aliases || !modeA) {
    return <p>{t.common.loading}</p>;
  }
  const { planning, loading, outcome, outdated, analyze } = assistant;
  const { scenario, ranking, plan } = modeA;
  const result = outcome?.result.ok ? outcome.result : null;
  const simulatedData = hasSimulatedData(scenario);
  const comparison = compareModes(ranking, plan, result?.analysis ?? null);
  const metrics = planMetrics(plan);
  const n = (value: number) => formatNumber(value, locale);
  const texts = t.comparison;
  const pending = texts.notAnalyzed;

  function compare() {
    // Se mide el mismo cálculo que muestra el modo A, en este navegador.
    const start = performance.now();
    const { ranked } = rankPlots(scenario, request!.forecasts, request!.today);
    buildPlan(scenario, ranked, request!.forecasts, request!.today);
    setRulesMs(performance.now() - start);
    void analyze();
  }

  const rows: [string, string, string][] = [
    [
      texts.rows.plan,
      fill(texts.values.plan, {
        days: n(metrics.workdays),
        planned: n(metrics.plannedHa),
        pending: n(metrics.pendingHa),
      }),
      texts.values.samePlan,
    ],
    [
      texts.rows.conflicts,
      fill(texts.values.detected, { count: comparison.conflictTypes }),
      result
        ? fill(texts.values.explained, {
            count: comparison.explainedTypes,
            total: comparison.conflictTypes,
          })
        : pending,
    ],
    [
      texts.rows.alternatives,
      texts.values.none,
      result
        ? fill(texts.values.alternatives, {
            count: result.alternatives.length,
            dropped: result.droppedAlternatives,
          })
        : pending,
    ],
    [
      texts.rows.time,
      rulesMs === null
        ? pending
        : rulesMs < 1
          ? texts.values.underMs
          : `${n(Math.round(rulesMs))} ms`,
      result
        ? `${n(Math.round(result.meta.latencyMs / 100) / 10)} s`
        : pending,
    ],
    [
      texts.rows.cost,
      texts.values.noTokens,
      result
        ? fill(texts.values.tokens, {
            tokens: n(result.meta.tokens),
            attempts: result.meta.attempts,
          })
        : pending,
    ],
    [texts.rows.network, texts.values.forecastOnly, texts.values.needsAi],
    [texts.rows.repeat, texts.values.identical, texts.values.mayVary],
    [texts.rows.risk, texts.values.ruleRisk, texts.values.aiRisk],
  ];

  return (
    <section aria-labelledby="comparison-title" className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="comparison-title" className="mr-auto text-lg font-semibold">
          {t.modules.comparison.name}
        </h2>
        {simulatedData && <SimulatedBadge label={t.planning.simulatedData} />}
      </div>
      <StorageNotices state={planning.state} />
      <p className="text-sm text-muted">{texts.intro}</p>

      {ranking.ranked.length === 0 ? (
        <p className="text-muted">
          {t.planning.noEnabled}{" "}
          <Link href="/parcelas" className="text-brand underline">
            {t.modules.plots.name}
          </Link>
        </p>
      ) : (
        <>
          <div className="space-y-2">
            <Button
              variant="primary"
              disabled={loading || planning.weatherLoading}
              onClick={compare}
            >
              {loading ? t.assistant.analyzing : texts.compare}
            </Button>
            <p className="text-sm text-muted">
              {planning.weatherLoading
                ? t.planning.weatherLoading
                : t.assistant.privacy}
            </p>
          </div>

          <div aria-live="polite" className="space-y-3">
            {loading && (
              <p className="text-sm text-muted">{t.assistant.loadingHint}</p>
            )}
            {outdated && <Notice>{t.assistant.outdated}</Notice>}
            {outcome?.cached && (
              <p className="text-sm text-muted">{t.assistant.cached}</p>
            )}
            {outcome && !outcome.result.ok && (
              <Notice tone="error">
                {t.assistant.errors[outcome.result.code]} {texts.onlyA}
              </Notice>
            )}
            {result && result.unverifiedNumbers.length > 0 && (
              <Notice>
                {fill(t.assistant.unverifiedNumbers, {
                  numbers: result.unverifiedNumbers.join("; "),
                })}
              </Notice>
            )}
          </div>

          <section className="space-y-2">
            <h3 className="font-semibold">{texts.summaryTitle}</h3>
            <div className="overflow-x-auto">
              <table className="w-full min-w-xl text-sm">
                <thead>
                  <tr className="border-b border-line text-left">
                    <th scope="col" className="py-2 pr-3 font-medium">
                      {texts.aspect}
                    </th>
                    <th scope="col" className="py-2 pr-3 font-medium">
                      {texts.modeA}
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      {texts.modeB}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(([label, a, b]) => (
                    <tr key={label} className="border-b border-line align-top">
                      <th
                        scope="row"
                        className="py-2 pr-3 text-left font-normal text-muted"
                      >
                        {label}
                      </th>
                      <td className="py-2 pr-3">{a}</td>
                      <td className="py-2">{b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold">{texts.casesTitle}</h3>
              {result && (
                <Badge tone="outline" icon="spark">
                  {texts.modeBGenerated}
                </Badge>
              )}
            </div>
            <ComparisonTable
              comparison={comparison}
              scenario={scenario}
              aliases={aliases}
              analyzed={result !== null}
              lang={request.locale}
            />
          </section>

          {result && result.alternatives.length > 0 && (
            <section className="space-y-2">
              <h3 className="font-semibold">{t.assistant.alternativesTitle}</h3>
              <p className="text-sm text-muted">
                {t.assistant.alternativesHint}
              </p>
              <AlternativeList
                alternatives={result.alternatives}
                request={request}
                aliases={aliases}
                scenario={scenario}
                ranked={ranking.ranked}
                base={metrics}
              />
            </section>
          )}

          <section className="space-y-3">
            <h3 className="font-semibold">{texts.decision.title}</h3>
            <p className="text-sm text-muted">{texts.decision.hint}</p>
            <DecisionPanel
              // Un análisis nuevo reinicia la elección: los índices ya no valen.
              key={outcome ? JSON.stringify(outcome.result.meta) : "base"}
              base={plan}
              alternatives={result?.alternatives ?? []}
              aliases={aliases}
              aiShown={result !== null}
              simulatedData={simulatedData}
              disabled={loading || outdated}
            />
          </section>
        </>
      )}
    </section>
  );
}
