"use client";

import { useState } from "react";
import { DemoLoader } from "@/components/DemoLoader";
import { SatelliteMap } from "@/components/field/SatelliteMap";
import { Icon } from "@/components/icons";
import { STATUS_ICONS } from "@/components/plots/badges";
import { PlotCard } from "@/components/plots/PlotCard";
import { PlotForm } from "@/components/plots/PlotForm";
import { StorageNotices } from "@/components/StorageNotices";
import { Button, PageHeader } from "@/components/ui";
import { PLOT_STATUSES, type Plot } from "@/domain/models";
import { areaByStatus, removePlot, savePlot } from "@/domain/scenario";
import { formatNumber } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";
import { scenarioStore } from "@/services/scenarioStore";
import { useScenarioState } from "@/services/useScenario";

type Editing = { plot: Plot | null } | null;

export default function PlotsPage() {
  const { locale, t } = useLanguage();
  const state = useScenarioState();
  const [editing, setEditing] = useState<Editing>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [message, setMessage] = useState<"saved" | "removed" | "demo" | null>(
    null,
  );

  if (!state) return <p>{t.common.loading}</p>;

  const { scenario } = state;
  const totals = areaByStatus(scenario.plots);
  const messageText = message && {
    saved: t.plots.saved,
    removed: t.plots.removed,
    demo: t.demo.loaded,
  }[message];

  function edit(plot: Plot | null) {
    setMessage(null);
    setEditing({ plot });
  }

  function handleSave(plot: Plot) {
    scenarioStore.update((current) => savePlot(current, plot));
    setEditing(null);
    setMessage("saved");
  }

  function handleRemove(plotId: string) {
    scenarioStore.update((current) => removePlot(current, plotId));
    if (editing?.plot?.id === plotId) setEditing(null);
    setMessage("removed");
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title={t.modules.plots.name}
        description={t.modules.plots.description}
        aside={
          <>
            <Button variant="primary" onClick={() => edit(null)}>
              {t.plots.add}
            </Button>
            <DemoLoader
              scenario={scenario}
              onLoaded={() => {
                setEditing(null);
                setMessage("demo");
              }}
            />
          </>
        }
      />

      <StorageNotices state={state} />
      <p
        role="status"
        className="flex items-center gap-2 text-sm font-medium text-brand empty:hidden"
      >
        {messageText && <Icon name="check" />}
        {messageText}
      </p>

      {editing && (
        <PlotForm
          // Reinicia el formulario al pasar de una parcela a otra.
          key={editing.plot?.id ?? "new"}
          plot={editing.plot}
          otherPlots={scenario.plots.filter((p) => p.id !== editing.plot?.id)}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      )}

      {scenario.plots.length === 0 ? (
        <p className="text-muted">{t.plots.empty}</p>
      ) : (
        <>
          <dl
            aria-label={t.plots.summaryLabel}
            className="panel grid grid-cols-3 divide-x divide-line"
          >
            {PLOT_STATUSES.map((status) => (
              <div
                key={status}
                className="p-4 sm:p-5"
              >
                <dt className="flex items-center gap-1 text-xs text-muted">
                  <Icon name={STATUS_ICONS[status]} className="size-3.5" />
                  {t.plots.status[status]}
                </dt>
                <dd className="mt-1 tabular-nums text-xl font-medium">
                  {formatNumber(totals[status], locale)} ha
                </dd>
              </div>
            ))}
          </dl>
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <ul className="panel divide-y divide-line">
            {scenario.plots.map((plot) => (
              <PlotCard
                key={plot.id}
                plot={plot}
                onEdit={() => edit(plot)}
                onRemove={() => handleRemove(plot.id)}
              />
            ))}
          </ul>
          <SatelliteMap
            plots={scenario.plots}
            selectedId={focusedId}
            onSelect={setFocusedId}
            className="h-80 xl:h-96"
          />
          </div>
        </>
      )}
    </section>
  );
}
