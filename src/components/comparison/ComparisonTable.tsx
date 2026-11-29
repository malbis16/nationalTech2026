"use client";

import { conflictText } from "@/components/planning/conflictText";
import { showNames, type Aliases } from "@/domain/assistant/request";
import type { Comparison, ComparisonRow } from "@/domain/comparison";
import type { Scenario } from "@/domain/models";
import type { FactorName } from "@/domain/priority";
import type { Locale } from "@/i18n";
import { fill, formatNumber } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";

export function ComparisonTable({
  comparison,
  scenario,
  aliases,
  analyzed,
  lang,
}: {
  comparison: Comparison;
  scenario: Scenario;
  aliases: Aliases;
  analyzed: boolean;
  lang: Locale;
}) {
  const { locale, t } = useLanguage();
  const n = (value: number) => formatNumber(value, locale);

  function ruleTexts(row: ComparisonRow): string[] {
    const texts = row.conflicts.map((c) => conflictText(c, scenario, t, locale));
    for (const item of row.missing) {
      texts.push(
        `${item.plot.name}: ${fill(t.priorities.missing, {
          factors: item.missing
            .map((name) => t.priorities.factors[name])
            .join(", "),
        })}`,
      );
    }
    if (row.top) {
      const { plot, score, factors } = row.top;
      const points = (Object.keys(factors) as FactorName[])
        .map((name) => `${t.priorities.factors[name]} ${n(factors[name].points)}`)
        .join("; ");
      texts.push(
        `${plot.name}: ${n(score)} ${t.priorities.outOf} (${points}).`,
      );
    }
    return texts;
  }

  return (
    <div className="space-y-2">
      <ul className="space-y-4">
        {comparison.rows.map((row) => {
          const rules = ruleTexts(row);
          return (
            <li
              key={row.id}
              className="space-y-3 rounded-lg border border-line bg-surface p-4 shadow-sm"
            >
              <h4 className="font-semibold">{t.comparison.cases[row.id]}</h4>
              <div className="grid gap-4 text-sm md:grid-cols-2">
                <div className="space-y-1">
                  <h5 className="text-xs font-medium text-muted">
                    {t.comparison.modeA}
                  </h5>
                  {rules.length === 0 ? (
                    <p className="text-muted">{t.comparison.nothingShown}</p>
                  ) : (
                    rules.map((text) => <p key={text}>{text}</p>)
                  )}
                </div>
                <div className="space-y-1 border-t border-line pt-3 md:border-t-0 md:border-l md:pt-0 md:pl-4">
                  <h5 className="text-xs font-medium text-muted">
                    {t.comparison.modeB}
                  </h5>
                  {row.aiTexts.length === 0 ? (
                    <p className="text-muted">
                      {analyzed
                        ? t.comparison.nothingAdded
                        : t.comparison.notAnalyzed}
                    </p>
                  ) : (
                    row.aiTexts.map((text, index) => (
                      <p key={index} lang={lang}>
                        {showNames(text, aliases)}
                      </p>
                    ))
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {comparison.absent.length > 0 && (
        <p className="text-xs text-muted">
          {fill(t.comparison.absent, {
            cases: comparison.absent
              .map((id) => t.comparison.cases[id])
              .join("; "),
          })}
        </p>
      )}
    </div>
  );
}
