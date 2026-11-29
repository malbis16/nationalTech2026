"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnalysisView } from "@/components/assistant/AnalysisView";
import { SimulatedBadge } from "@/components/plots/badges";
import { StorageNotices } from "@/components/StorageNotices";
import { Button, Field, Notice } from "@/components/ui";
import {
  anonymizeRequest,
  MAX_QUESTION,
  type Aliases,
  type AssistantRequest,
} from "@/domain/assistant/request";
import type { AssistantResult } from "@/domain/assistant/run";
import { fill } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";
import { askAssistant } from "@/services/assistantClient";
import { usePlanning } from "@/services/usePlanning";

interface Outcome {
  result: AssistantResult;
  request: AssistantRequest;
  aliases: Aliases;
  cached: boolean;
}

/** Lo analizado, sin la pregunta: si cambia, el análisis quedó desactualizado. */
const dataKey = (request: AssistantRequest, aliases: Aliases) =>
  JSON.stringify([{ ...request, question: null }, aliases]);

export default function AssistantPage() {
  const { locale, t } = useLanguage();
  const planning = usePlanning();
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  const scenario = planning?.scenario;
  const forecasts = planning?.forecasts;
  const today = planning?.today;
  const current = useMemo(
    () =>
      scenario && forecasts && today
        ? anonymizeRequest({
            locale,
            today,
            question: question.trim() || null,
            scenario,
            forecasts,
          })
        : null,
    [locale, question, scenario, forecasts, today],
  );

  if (!planning || !current) return <p>{t.common.loading}</p>;

  async function analyze() {
    if (!current) return;
    setLoading(true);
    setOutcome(null);
    const reply = await askAssistant(current.request);
    setOutcome({ ...reply, ...current });
    setLoading(false);
  }

  const outdated =
    outcome !== null &&
    dataKey(outcome.request, outcome.aliases) !==
      dataKey(current.request, current.aliases);
  const hasSimulated = [
    ...planning.scenario.plots,
    ...planning.scenario.machines,
    planning.scenario.logistics,
  ].some((item) => item.origin === "simulated");
  // Al reemplazar nombres por alias la pregunta puede crecer más allá del límite.
  const tooLong = (current.request.question?.length ?? 0) > MAX_QUESTION;

  return (
    <section aria-labelledby="assistant-title" className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="assistant-title" className="mr-auto text-lg font-semibold">
          {t.modules.assistant.name}
        </h2>
        {hasSimulated && <SimulatedBadge label={t.planning.simulatedData} />}
      </div>
      <StorageNotices state={planning.state} />
      <p className="text-sm text-muted">{t.assistant.intro}</p>
      <p className="text-sm text-muted">{t.assistant.privacy}</p>

      {planning.ranking.ranked.length === 0 ? (
        <p className="text-muted">
          {t.planning.noEnabled}{" "}
          <Link href="/parcelas" className="text-brand underline">
            {t.modules.plots.name}
          </Link>
        </p>
      ) : (
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            void analyze();
          }}
        >
          <div className="flex flex-wrap gap-2">
            {t.assistant.presets.map((preset) => (
              <Button
                key={preset}
                disabled={loading}
                onClick={() => setQuestion(preset)}
              >
                {preset}
              </Button>
            ))}
          </div>
          <Field
            id="question"
            label={t.assistant.question}
            optionalLabel={t.common.optional}
            hint={fill(t.assistant.questionHint, {
              used: question.length,
              max: MAX_QUESTION,
            })}
            error={tooLong ? t.assistant.questionTooLong : undefined}
          >
            {(aria) => (
              <textarea
                {...aria}
                rows={3}
                maxLength={MAX_QUESTION}
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
              />
            )}
          </Field>
          <Button
            type="submit"
            variant="primary"
            disabled={loading || planning.weatherLoading || tooLong}
          >
            {loading ? t.assistant.analyzing : t.assistant.analyze}
          </Button>
          {planning.weatherLoading && (
            <p className="text-sm text-muted">{t.planning.weatherLoading}</p>
          )}
        </form>
      )}

      <div aria-live="polite" className="space-y-4">
        {loading && (
          <p className="text-sm text-muted">{t.assistant.loadingHint}</p>
        )}
        {outcome && outdated && <Notice>{t.assistant.outdated}</Notice>}
        {outcome?.cached && (
          <p className="text-sm text-muted">{t.assistant.cached}</p>
        )}
        {outcome &&
          (outcome.result.ok ? (
            <AnalysisView
              result={outcome.result}
              request={outcome.request}
              aliases={outcome.aliases}
            />
          ) : (
            <>
              <Notice tone="error">
                {t.assistant.errors[outcome.result.code]}
              </Notice>
              <p className="text-sm">
                {t.assistant.fallback}{" "}
                <Link href="/planificacion" className="text-brand underline">
                  {t.modules.planning.name}
                </Link>
              </p>
            </>
          ))}
      </div>
    </section>
  );
}
