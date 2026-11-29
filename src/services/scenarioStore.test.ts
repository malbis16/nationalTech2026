import { describe, expect, it, vi } from "vitest";
import { createDemoScenario } from "@/domain/demoScenario";
import { createEmptyScenario } from "@/domain/scenario";
import { BACKUP_KEY, createScenarioStore, SCENARIO_KEY } from "./scenarioStore";

const demo = createDemoScenario("2026-11-29");

function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

describe("almacén del escenario", () => {
  it("sin datos guardados empieza vacío y sin avisos", () => {
    const storage = fakeStorage();
    expect(createScenarioStore(() => storage).getState()).toEqual({
      scenario: createEmptyScenario(),
      loadFailed: false,
      saveFailed: false,
    });
  });

  it("guarda y recupera el escenario al volver a abrir", () => {
    const storage = fakeStorage();
    createScenarioStore(() => storage).update(() => demo);
    expect(createScenarioStore(() => storage).getState().scenario).toEqual(demo);
  });

  it("mantiene la misma referencia mientras nada cambia", () => {
    const storage = fakeStorage();
    const store = createScenarioStore(() => storage);
    expect(store.getState()).toBe(store.getState());
  });

  it("avisa a los suscriptores y deja de hacerlo al desuscribirse", () => {
    const storage = fakeStorage();
    const store = createScenarioStore(() => storage);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.update(() => demo);
    unsubscribe();
    store.update(() => demo);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it.each(["{no es json", JSON.stringify({ ...demo, version: 99 })])(
    "ante datos ilegibles avisa, y respalda antes de sobrescribir",
    (raw) => {
      const storage = fakeStorage({ [SCENARIO_KEY]: raw });
      const store = createScenarioStore(() => storage);
      expect(store.getState().loadFailed).toBe(true);
      expect(storage.data.get(SCENARIO_KEY)).toBe(raw);

      store.update(() => demo);
      expect(storage.data.get(BACKUP_KEY)).toBe(raw);
      expect(store.getState()).toMatchObject({
        scenario: demo,
        loadFailed: false,
      });
    },
  );

  it("si no se puede guardar, conserva el cambio en memoria y avisa", () => {
    const storage = {
      ...fakeStorage(),
      setItem: () => {
        throw new Error("sin espacio");
      },
    };
    const store = createScenarioStore(() => storage);
    store.update(() => demo);
    expect(store.getState()).toMatchObject({ scenario: demo, saveFailed: true });
  });

  it("recarga los cambios hechos por otra pestaña", () => {
    const storage = fakeStorage();
    const store = createScenarioStore(() => storage);
    store.getState();
    storage.setItem(SCENARIO_KEY, JSON.stringify(demo));
    store.reload();
    expect(store.getState().scenario).toEqual(demo);
  });
});
