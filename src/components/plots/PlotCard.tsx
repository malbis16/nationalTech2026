"use client";

import { useState } from "react";
import { Badge, Button } from "@/components/ui";
import type { Plot } from "@/domain/models";
import { formatDate, formatNumber } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";

interface PlotCardProps {
  plot: Plot;
  onEdit: () => void;
  onRemove: () => void;
}

export function PlotCard({ plot, onEdit, onRemove }: PlotCardProps) {
  const { locale, t } = useLanguage();
  const [confirming, setConfirming] = useState(false);

  const withUnit = (value: number | null, unit: string) =>
    value === null
      ? t.common.unknown
      : `${formatNumber(value, locale)} ${unit}`.trim();

  const { latitude, longitude } = plot.coordinates;
  const details: [string, string][] = [
    [t.plots.fields.areaHa, formatNumber(plot.areaHa, locale)],
    // Con punto decimal en ambos idiomas, para poder copiarlas en un mapa.
    [t.plots.list.coordinates, `${latitude}, ${longitude}`],
    [t.plots.list.yield, withUnit(plot.estimatedYieldTPerHa, "t/ha")],
    [t.plots.list.age, withUnit(plot.caneAgeMonths, t.plots.list.months)],
    [t.plots.list.brix, withUnit(plot.brixDegrees, "")],
  ];
  if (plot.status === "enabled") {
    details.push([
      t.plots.fields.enabledSince,
      plot.enabledSince
        ? formatDate(plot.enabledSince, locale)
        : t.common.unknown,
    ]);
  }

  return (
    <li className="rounded-lg border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="mr-auto font-semibold break-words">{plot.name}</h3>
        <Badge tone={plot.status === "enabled" ? "brand" : "neutral"}>
          {t.plots.status[plot.status]}
        </Badge>
        {plot.origin === "simulated" && (
          <Badge tone="warning">{t.origin.simulated}</Badge>
        )}
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-muted">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      {confirming ? (
        <div className="mt-4">
          <p className="mb-2 text-sm">{t.plots.removeQuestion}</p>
          <div className="flex gap-2">
            <Button variant="danger" onClick={onRemove}>
              {t.common.confirm}
            </Button>
            <Button autoFocus onClick={() => setConfirming(false)}>
              {t.common.cancel}
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex gap-2">
          <Button onClick={onEdit} aria-label={`${t.common.edit}: ${plot.name}`}>
            {t.common.edit}
          </Button>
          <Button
            variant="danger"
            onClick={() => setConfirming(true)}
            aria-label={`${t.common.remove}: ${plot.name}`}
          >
            {t.common.remove}
          </Button>
        </div>
      )}
    </li>
  );
}
