"use client";

import { useMemo, useState } from "react";
import {
  anonymizeRequest,
  type Aliases,
  type AssistantRequest,
} from "@/domain/assistant/request";
import type { AssistantResult } from "@/domain/assistant/run";
import { useLanguage } from "@/i18n/LanguageProvider";
import { askAssistant } from "./assistantClient";
import { usePlanning } from "./usePlanning";

export interface AssistantOutcome {
  result: AssistantResult;
  request: AssistantRequest;
  aliases: Aliases;
  cached: boolean;
}

/** Lo analizado, sin la pregunta: si cambia, el análisis quedó desactualizado. */
const dataKey = (request: AssistantRequest, aliases: Aliases) =>
  JSON.stringify([{ ...request, question: null }, aliases]);

/** Consulta a la IA sobre los datos actuales; null mientras se prepara la página. */
export function useAssistant(question: string) {
  const { locale } = useLanguage();
  const planning = usePlanning();
  const [loading, setLoading] = useState(false);
  const [outcome, setOutcome] = useState<AssistantOutcome | null>(null);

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
  if (!planning || !current) return null;

  return {
    planning,
    current,
    loading,
    outcome,
    outdated:
      outcome !== null &&
      dataKey(outcome.request, outcome.aliases) !==
        dataKey(current.request, current.aliases),
    async analyze() {
      setLoading(true);
      setOutcome(null);
      const reply = await askAssistant(current.request);
      setOutcome({ ...reply, ...current });
      setLoading(false);
    },
  };
}
