"use client";

import { useState } from "react";
import { Button } from "@/components/ui";
import { todayInBolivia } from "@/domain/dates";
import { createDemoScenario } from "@/domain/demoScenario";
import type { Scenario } from "@/domain/models";
import { isEmptyScenario } from "@/domain/scenario";
import { useLanguage } from "@/i18n/LanguageProvider";
import { scenarioStore } from "@/services/scenarioStore";

/** Carga los datos simulados; si ya hay datos, pide confirmación antes de reemplazarlos. */
export function DemoLoader({
  scenario,
  onLoaded,
}: {
  scenario: Scenario;
  onLoaded: () => void;
}) {
  const { t } = useLanguage();
  const [confirming, setConfirming] = useState(false);

  function load() {
    scenarioStore.update(() => createDemoScenario(todayInBolivia()));
    setConfirming(false);
    onLoaded();
  }

  if (confirming) {
    return (
      <div className="w-full rounded border border-line bg-surface p-3">
        <p className="mb-2 text-sm">{t.demo.replaceWarning}</p>
        <div className="flex gap-2">
          <Button variant="danger" onClick={load}>
            {t.common.confirm}
          </Button>
          <Button autoFocus onClick={() => setConfirming(false)}>
            {t.common.cancel}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Button
      onClick={() => (isEmptyScenario(scenario) ? load() : setConfirming(true))}
    >
      {t.demo.load}
    </Button>
  );
}
