"use client";

import { useState, useSyncExternalStore } from "react";
import { changeText } from "@/components/assistant/changeText";
import { SimulatedBadge } from "@/components/plots/badges";
import { Button, Field, Notice } from "@/components/ui";
import {
  planMetrics,
  type Alternative,
} from "@/domain/assistant/alternatives";
import { showNames, type Aliases } from "@/domain/assistant/request";
import type { Plan } from "@/domain/planner";
import { fill, formatDateTime, formatNumber } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";
import {
  decisionStore,
  MAX_REASON,
  type DecisionState,
} from "@/services/decisionStore";
import { newId } from "@/services/newId";

const SERVER_STATE: DecisionState = { decisions: [], saveFailed: false };

/** La persona elige y queda registrado. No cambia parcelas, recursos ni el plan calculado. */
export function DecisionPanel({
  base,
  alternatives,
  aliases,
  aiShown,
  simulatedData,
  disabled,
}: {
  base: Plan;
  alternatives: Alternative[];
  aliases: Aliases;
  aiShown: boolean;
  simulatedData: boolean;
  disabled: boolean;
}) {
  const { locale, t } = useLanguage();
  const { decisions, saveFailed } = useSyncExternalStore(
    decisionStore.subscribe,
    decisionStore.getState,
    () => SERVER_STATE,
  );
  const [choice, setChoice] = useState<number | "base" | null>(null);
  const [reason, setReason] = useState("");
  const [saved, setSaved] = useState(false);
  const [clearing, setClearing] = useState(false);
  const n = (value: number) => formatNumber(value, locale);

  const chosen = typeof choice === "number" ? alternatives[choice] : null;
  const ready = choice === "base" || (chosen && !chosen.hypothetical);

  function register() {
    if (!ready || disabled) return;
    const metrics = chosen ? chosen.metrics : planMetrics(base);
    decisionStore.add({
      id: newId("decision"),
      at: new Date().toISOString(),
      choice: chosen ? "alternative" : "base",
      title: chosen ? showNames(chosen.title, aliases) : null,
      changes: (chosen?.changes ?? []).map((change) =>
        changeText(change, aliases, t, locale),
      ),
      workdays: metrics.workdays,
      plannedHa: metrics.plannedHa,
      pendingHa: metrics.pendingHa,
      reason: reason.trim() || null,
      aiShown,
      simulatedData,
    });
    setChoice(null);
    setReason("");
    setSaved(true);
  }

  const options = [
    {
      value: "base" as const,
      label: t.comparison.decision.keepBase,
      detail: null,
      blocked: false,
    },
    ...alternatives.map((alternative, index) => ({
      value: index,
      label: showNames(alternative.title, aliases),
      detail: alternative.changes
        .map((change) => changeText(change, aliases, t, locale))
        .join(" · "),
      blocked: alternative.hypothetical,
    })),
  ];

  return (
    <div className="space-y-4">
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          register();
        }}
      >
        <fieldset disabled={disabled} className="space-y-2">
          <legend className="sr-only">{t.comparison.decision.title}</legend>
          {options.map((option) => (
            <label
              key={option.value}
              className="flex min-h-11 gap-3 rounded-md border border-line bg-surface p-3 text-sm"
            >
              <input
                type="radio"
                name="decision"
                className="mt-0.5 size-4 shrink-0 accent-brand"
                disabled={option.blocked}
                checked={choice === option.value}
                onChange={() => {
                  setChoice(option.value);
                  setSaved(false);
                }}
              />
              <span>
                <span className="font-medium">{option.label}</span>
                {option.detail && (
                  <span className="block text-muted">{option.detail}</span>
                )}
                {option.blocked && (
                  <span className="block text-muted">
                    {t.comparison.decision.hypothetical}
                  </span>
                )}
              </span>
            </label>
          ))}
        </fieldset>
        <Field
          id="decision-reason"
          label={t.comparison.decision.reason}
          optionalLabel={t.common.optional}
          hint={t.comparison.decision.reasonHint}
        >
          {(aria) => (
            <textarea
              {...aria}
              rows={2}
              maxLength={MAX_REASON}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          )}
        </Field>
        <Button type="submit" variant="primary" disabled={disabled || !ready}>
          {t.comparison.decision.register}
        </Button>
        <p aria-live="polite" className="text-sm">
          {saved && t.comparison.decision.saved}
        </p>
      </form>
      {saveFailed && <Notice tone="error">{t.storage.saveFailed}</Notice>}

      {decisions.length > 0 && (
        <section className="space-y-2">
          <h4 className="font-semibold">{t.comparison.decision.history}</h4>
          <ul className="space-y-2 text-sm">
            {decisions.map((decision) => (
              <li
                key={decision.id}
                className="space-y-1 rounded-md border border-line bg-surface p-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-auto font-medium">
                    {decision.title ?? t.comparison.decision.keepBase}
                  </span>
                  {decision.simulatedData && (
                    <SimulatedBadge label={t.planning.simulatedData} />
                  )}
                </div>
                <p className="text-muted">
                  {formatDateTime(decision.at, locale)} ·{" "}
                  {decision.aiShown
                    ? t.comparison.decision.withAi
                    : t.comparison.decision.withoutAi}
                </p>
                {decision.changes.length > 0 && (
                  <p>{decision.changes.join(" · ")}</p>
                )}
                <p>
                  {fill(t.comparison.decision.metrics, {
                    days: n(decision.workdays),
                    planned: n(decision.plannedHa),
                    pending: n(decision.pendingHa),
                  })}
                </p>
                {decision.reason && (
                  <p>
                    {t.comparison.decision.reason}: {decision.reason}
                  </p>
                )}
              </li>
            ))}
          </ul>
          {clearing ? (
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm">{t.comparison.decision.clearQuestion}</p>
              <Button
                variant="danger"
                onClick={() => {
                  decisionStore.clear();
                  setClearing(false);
                }}
              >
                {t.common.confirm}
              </Button>
              <Button autoFocus onClick={() => setClearing(false)}>
                {t.common.cancel}
              </Button>
            </div>
          ) : (
            <Button onClick={() => setClearing(true)}>
              {t.comparison.decision.clear}
            </Button>
          )}
        </section>
      )}
    </div>
  );
}
