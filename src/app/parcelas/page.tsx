"use client";

import { useState } from "react";
import { DemoLoader } from "@/components/DemoLoader";
import { Icon } from "@/components/icons";
import { STATUS_ICONS } from "@/components/plots/badges";
import { PlotCard } from "@/components/plots/PlotCard";
import { PlotForm } from "@/components/plots/PlotForm";
import { Button, Notice } from "@/components/ui";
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
  const [message, setMessage] = useState<"saved" | "removed" | "demo" | null>(
    null,
  );

  if (!state) return <p>{t.common.loading}</p>;

  const { scenario, loadFailed, saveFailed } = state;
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
    <section aria-labelledby="plots-title" className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="plots-title" className="mr-auto text-lg font-semibold">
          {t.modules.plots.name}
        </h2>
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
      </div>

      {loadFailed && <Notice tone="error">{t.storage.loadFailed}</Notice>}
      {saveFailed && <Notice tone="error">{t.storage.saveFailed}</Notice>}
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
            className="grid grid-cols-3 gap-3"
          >
            {PLOT_STATUSES.map((status) => (
              <div
                key={status}
                className={`rounded-lg border border-line bg-surface p-3 shadow-sm ${
                  status === "enabled" ? "border-l-4 border-l-brand" : ""
                }`}
              >
                <dt className="flex items-center gap-1 text-xs text-muted">
                  <Icon name={STATUS_ICONS[status]} className="size-3.5" />
                  {t.plots.status[status]}
                </dt>
                <dd className="text-lg font-semibold">
                  {formatNumber(totals[status], locale)} ha
                </dd>
              </div>
            ))}
          </dl>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {scenario.plots.map((plot) => (
              <PlotCard
                key={plot.id}
                plot={plot}
                onEdit={() => edit(plot)}
                onRemove={() => handleRemove(plot.id)}
              />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
