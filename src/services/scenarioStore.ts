import { scenarioSchema, type Scenario } from "@/domain/models";
import { createEmptyScenario } from "@/domain/scenario";

export const SCENARIO_KEY = "planificador-cosecha:scenario";
export const BACKUP_KEY = "planificador-cosecha:scenario-backup";

export interface ScenarioState {
  scenario: Scenario;
  /** Había datos guardados que no se pudieron interpretar. */
  loadFailed: boolean;
  /** El último cambio no se pudo guardar: solo vive en memoria. */
  saveFailed: boolean;
}

type Storage = Pick<globalThis.Storage, "getItem" | "setItem">;

/** Almacén del escenario sobre localStorage. Recibe el almacenamiento para poder probarlo. */
export function createScenarioStore(getStorage: () => Storage) {
  let state: ScenarioState | null = null;
  const listeners = new Set<() => void>();

  function load(): ScenarioState {
    const empty = { scenario: createEmptyScenario(), saveFailed: false };
    let raw: string | null;
    try {
      raw = getStorage().getItem(SCENARIO_KEY);
    } catch {
      return { ...empty, loadFailed: true };
    }
    if (raw === null) return { ...empty, loadFailed: false };
    try {
      const scenario = scenarioSchema.parse(JSON.parse(raw));
      return { scenario, loadFailed: false, saveFailed: false };
    } catch {
      return { ...empty, loadFailed: true };
    }
  }

  function getState(): ScenarioState {
    state ??= load();
    return state;
  }

  function emit() {
    listeners.forEach((listener) => listener());
  }

  return {
    getState,

    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    update(change: (scenario: Scenario) => Scenario) {
      const current = getState();
      const scenario = change(current.scenario);
      let saveFailed = false;
      try {
        const storage = getStorage();
        if (current.loadFailed) {
          // Antes de sobrescribir datos ilegibles, se guarda una copia.
          const unreadable = storage.getItem(SCENARIO_KEY);
          if (unreadable !== null) storage.setItem(BACKUP_KEY, unreadable);
        }
        storage.setItem(SCENARIO_KEY, JSON.stringify(scenario));
      } catch {
        saveFailed = true;
      }
      state = { scenario, loadFailed: false, saveFailed };
      emit();
    },

    /** Vuelve a leer lo guardado, por ejemplo cuando otra pestaña lo cambió. */
    reload() {
      state = null;
      emit();
    },
  };
}

export const scenarioStore = createScenarioStore(() => window.localStorage);
