"use client";

import { useState } from "react";
import { DemoLoader } from "@/components/DemoLoader";
import { Icon } from "@/components/icons";
import { LogisticsPanel } from "@/components/resources/LogisticsPanel";
import { MachineCard } from "@/components/resources/MachineCard";
import { MachineForm } from "@/components/resources/MachineForm";
import { StorageNotices } from "@/components/StorageNotices";
import { Button } from "@/components/ui";
import type { Machine } from "@/domain/models";
import {
  harvestCapacity,
  isEmptyScenario,
  removeMachine,
  saveLogistics,
  saveMachine,
} from "@/domain/scenario";
import { formatNumber } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";
import { scenarioStore } from "@/services/scenarioStore";
import { useScenarioState } from "@/services/useScenario";

type Message = "saved" | "removed" | "logisticsSaved" | "demo";

export default function ResourcesPage() {
  const { locale, t } = useLanguage();
  const state = useScenarioState();
  const [editing, setEditing] = useState<{ machine: Machine | null } | null>(
    null,
  );
  const [message, setMessage] = useState<Message | null>(null);

  if (!state) return <p>{t.common.loading}</p>;

  const { scenario } = state;
  const capacity = harvestCapacity(scenario);
  const messageText =
    message && (message === "demo" ? t.demo.loaded : t.resources[message]);

  const tiles = [
    {
      label: t.resources.capacity.available,
      value: `${formatNumber(capacity.availableHaPerDay, locale)} ${t.resources.haPerDay}`,
    },
    {
      label: t.resources.capacity.enabled,
      value: `${formatNumber(capacity.enabledHa, locale)} ha`,
    },
    {
      label: t.resources.capacity.deficit,
      value: `${formatNumber(capacity.deficitHa, locale)} ha`,
      warning: capacity.deficitHa > 0,
    },
  ];

  function edit(machine: Machine | null) {
    setMessage(null);
    setEditing({ machine });
  }

  return (
    <section aria-labelledby="resources-title" className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="resources-title" className="mr-auto text-lg font-semibold">
          {t.modules.resources.name}
        </h2>
        {isEmptyScenario(scenario) && (
          <DemoLoader scenario={scenario} onLoaded={() => setMessage("demo")} />
        )}
      </div>

      <StorageNotices state={state} />
      <p
        role="status"
        className="flex items-center gap-2 text-sm font-medium text-brand empty:hidden"
      >
        {messageText && <Icon name="check" />}
        {messageText}
      </p>

      <div>
        <dl
          aria-label={t.resources.capacity.title}
          className="grid gap-3 sm:grid-cols-3"
        >
          {tiles.map(({ label, value, warning }) => (
            <div
              key={label}
              className={`rounded-lg border p-3 shadow-sm ${
                warning
                  ? "border-l-4 border-accent bg-warning-surface"
                  : "border-line bg-surface"
              }`}
            >
              <dt className="flex items-center gap-1 text-xs">
                {warning && <Icon name="warning" className="size-3.5" />}
                {label}
              </dt>
              <dd className="text-lg font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-xs text-muted">{t.resources.capacity.note}</p>
      </div>

      <section aria-labelledby="machines-title" className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <h3 id="machines-title" className="mr-auto font-semibold">
            {t.resources.machinesTitle}
          </h3>
          <Button variant="primary" onClick={() => edit(null)}>
            {t.resources.add}
          </Button>
        </div>

        {editing && (
          <MachineForm
            // Reinicia el formulario al pasar de una cosechadora a otra.
            key={editing.machine?.id ?? "new"}
            machine={editing.machine}
            otherMachines={scenario.machines.filter(
              (m) => m.id !== editing.machine?.id,
            )}
            onSave={(machine) => {
              scenarioStore.update((current) => saveMachine(current, machine));
              setEditing(null);
              setMessage("saved");
            }}
            onCancel={() => setEditing(null)}
          />
        )}

        {scenario.machines.length === 0 ? (
          <p className="text-muted">{t.resources.empty}</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {scenario.machines.map((machine) => (
              <MachineCard
                key={machine.id}
                machine={machine}
                onStatusChange={(status) => {
                  scenarioStore.update((current) =>
                    saveMachine(current, { ...machine, status }),
                  );
                  // El formulario abierto tendría un estado anterior.
                  if (editing?.machine?.id === machine.id) setEditing(null);
                  setMessage("saved");
                }}
                onEdit={() => edit(machine)}
                onRemove={() => {
                  scenarioStore.update((current) =>
                    removeMachine(current, machine.id),
                  );
                  if (editing?.machine?.id === machine.id) setEditing(null);
                  setMessage("removed");
                }}
              />
            ))}
          </ul>
        )}
      </section>

      <LogisticsPanel
        logistics={scenario.logistics}
        onSave={(logistics) => {
          scenarioStore.update((current) => saveLogistics(current, logistics));
          setMessage("logisticsSaved");
        }}
      />
    </section>
  );
}
