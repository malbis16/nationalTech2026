"use client";

import Link from "next/link";
import { useState } from "react";
import { AnalysisView } from "@/components/assistant/AnalysisView";
import { SimulatedBadge } from "@/components/plots/badges";
import { StorageNotices } from "@/components/StorageNotices";
import { Button, Field, Notice, PageHeader } from "@/components/ui";
import { MAX_QUESTION } from "@/domain/assistant/request";
import { hasSimulatedData } from "@/domain/scenario";
import { fill } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useAssistant } from "@/services/useAssistant";

export default function AssistantPage() {
  const { t } = useLanguage();
  const [question, setQuestion] = useState("");
  const assistant = useAssistant(question);

  if (!assistant) return <p>{t.common.loading}</p>;
  const { planning, current, loading, outcome, outdated, analyze } = assistant;
  // Al reemplazar nombres por alias la pregunta puede crecer más allá del límite.
  const tooLong = (current.request.question?.length ?? 0) > MAX_QUESTION;

  return (
    <section className="space-y-6">
      <PageHeader
        title={t.modules.assistant.name}
        description={t.assistant.intro}
        aside={
          <>
            {hasSimulatedData(planning.scenario) && <SimulatedBadge label={t.planning.simulatedData} />}
          </>
        }
      />
      <StorageNotices state={planning.state} />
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
