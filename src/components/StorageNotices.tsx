"use client";

import { useLanguage } from "@/i18n/LanguageProvider";
import type { ScenarioState } from "@/services/scenarioStore";
import { Notice } from "./ui";

export function StorageNotices({ state }: { state: ScenarioState }) {
  const { t } = useLanguage();
  return (
    <>
      {state.loadFailed && <Notice tone="error">{t.storage.loadFailed}</Notice>}
      {state.saveFailed && <Notice tone="error">{t.storage.saveFailed}</Notice>}
    </>
  );
}
