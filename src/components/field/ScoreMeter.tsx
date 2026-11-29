"use client";

import type { FactorName, RankedPlot } from "@/domain/priority";
import { PRIORITY } from "@/domain/priority";
import { fill, formatNumber } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";

const FACTORS = Object.keys(PRIORITY.weights) as FactorName[];

/**
 * Los 100 puntos posibles, divididos según el peso de cada factor. El tramo lleno es lo obtenido y el
 * rayado, lo que faltó. Los textos de abajo repiten todos los valores.
 */
export function ScoreMeter({
  factors,
  detailed = true,
}: {
  factors: RankedPlot["factors"];
  detailed?: boolean;
}) {
  const { locale, t } = useLanguage();
  const n = (value: number) => formatNumber(value, locale);

  function measure(name: FactorName) {
    const { value } = factors[name];
    if (value === null) return t.common.unknown;
    if (name === "wait" && value === 1) return t.priorities.oneDay;
    return fill(t.priorities.values[name], {
      value: n(
        name === "fit" ? Math.round(value * 100) : Math.round(value * 10) / 10,
      ),
    });
  }

  return (
    <div className="space-y-3">
      <div
        aria-hidden="true"
        className="grid gap-0.5"
        style={{
          gridTemplateColumns: FACTORS.map(
            (name) => `${PRIORITY.weights[name]}fr`,
          ).join(" "),
        }}
      >
        {FACTORS.map((name) => (
          <div
            key={name}
            className="furrows h-3 overflow-hidden bg-surface-strong first:rounded-l last:rounded-r"
          >
            <div
              className="h-full rounded-r bg-growth"
              style={{
                width: `${(factors[name].points / factors[name].max) * 100}%`,
              }}
            />
          </div>
        ))}
      </div>
      {detailed && (
        <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[50fr_35fr_30fr]">
          {FACTORS.map((name) => (
            <div
              key={name}
              className="flex flex-wrap items-baseline justify-between gap-x-2 sm:block"
            >
              <dt className="text-xs text-muted">{t.priorities.factors[name]}</dt>
              <dd>
                <span className="font-mono font-medium">
                  {n(factors[name].points)}
                </span>
                <span className="font-mono text-xs text-muted">
                  /{factors[name].max}
                </span>
                <span className="ml-2 text-xs text-muted sm:ml-0 sm:block">
                  {measure(name)}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
