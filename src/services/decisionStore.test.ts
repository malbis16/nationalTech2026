import { describe, expect, it } from "vitest";
import { createDecisionStore, DECISIONS_KEY, type Decision } from "./decisionStore";

const decision = (id: string): Decision => ({
  id,
  at: "2026-11-29T16:00:00.000Z",
  choice: "base",
  title: null,
  changes: [],
  workdays: 3,
  plannedHa: 55,
  pendingHa: 0,
  reason: null,
  aiShown: false,
  simulatedData: true,
});

function memory(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (key: string) => data[key] ?? null,
    setItem: (key: string, value: string) => {
      data[key] = value;
    },
  };
}

describe("registro de decisiones", () => {
  it("guarda la más reciente primero y persiste", () => {
    const storage = memory();
    const store = createDecisionStore(() => storage);
    store.add(decision("a"));
    store.add(decision("b"));
    const reopened = createDecisionStore(() => storage).getState();
    expect(reopened.decisions.map((d) => d.id)).toEqual(["b", "a"]);
  });

  it("conserva solo las últimas 20", () => {
    const storage = memory();
    const limited = createDecisionStore(() => storage);
    for (let i = 0; i < 25; i++) limited.add(decision(String(i)));
    expect(limited.getState().decisions).toHaveLength(20);
    expect(limited.getState().decisions[0].id).toBe("24");
  });

  it("ignora datos ilegibles", () => {
    const storage = memory({ [DECISIONS_KEY]: "{roto" });
    expect(createDecisionStore(() => storage).getState().decisions).toEqual([]);
  });

  it("avisa si no se puede guardar y mantiene lo registrado", () => {
    const store = createDecisionStore(() => ({
      getItem: () => null,
      setItem: () => {
        throw new Error("lleno");
      },
    }));
    store.add(decision("a"));
    store.add(decision("b"));
    expect(store.getState()).toMatchObject({ saveFailed: true });
    expect(store.getState().decisions).toHaveLength(2);
  });

  it("borra el registro", () => {
    const storage = memory();
    const store = createDecisionStore(() => storage);
    store.add(decision("a"));
    store.clear();
    expect(storage.data[DECISIONS_KEY]).toBe("[]");
  });
});
