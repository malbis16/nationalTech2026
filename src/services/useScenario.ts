"use client";

import { useSyncExternalStore } from "react";
import { SCENARIO_KEY, scenarioStore } from "./scenarioStore";

function subscribe(listener: () => void) {
  const unsubscribe = scenarioStore.subscribe(listener);
  const onStorage = (event: StorageEvent) => {
    // key es null cuando otra pestaña borra todo el almacenamiento.
    if (event.key === SCENARIO_KEY || event.key === null) {
      scenarioStore.reload();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    unsubscribe();
    window.removeEventListener("storage", onStorage);
  };
}

/** Estado del escenario guardado; null mientras se prepara la página. */
export function useScenarioState() {
  return useSyncExternalStore(subscribe, scenarioStore.getState, () => null);
}
