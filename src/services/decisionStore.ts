import { z } from "zod";

export const DECISIONS_KEY = "planificador-cosecha:decisions";
export const MAX_REASON = 200;
const MAX_DECISIONS = 20;

const decisionSchema = z.object({
  id: z.string(),
  at: z.iso.datetime(),
  choice: z.enum(["base", "alternative"]),
  /** Título y cambios tal como los vio la persona; vacíos para el plan base. */
  title: z.string().nullable(),
  changes: z.array(z.string()),
  workdays: z.number(),
  plannedHa: z.number(),
  pendingHa: z.number(),
  reason: z.string().max(MAX_REASON).nullable(),
  /** Había un análisis de IA a la vista al decidir. */
  aiShown: z.boolean(),
  simulatedData: z.boolean(),
});
export type Decision = z.infer<typeof decisionSchema>;

export interface DecisionState {
  decisions: Decision[];
  saveFailed: boolean;
}

/** Registro de decisiones humanas en este navegador. No modifica parcelas ni recursos. */
export function createDecisionStore(
  getStorage: () => Pick<Storage, "getItem" | "setItem">,
) {
  let state: DecisionState | null = null;
  const listeners = new Set<() => void>();

  function load(): Decision[] {
    try {
      return z
        .array(decisionSchema)
        .parse(JSON.parse(getStorage().getItem(DECISIONS_KEY) ?? "[]"));
    } catch {
      return [];
    }
  }

  function getState(): DecisionState {
    state ??= { decisions: load(), saveFailed: false };
    return state;
  }

  function save(decisions: Decision[]) {
    let saveFailed = false;
    try {
      getStorage().setItem(DECISIONS_KEY, JSON.stringify(decisions));
    } catch {
      saveFailed = true;
    }
    state = { decisions, saveFailed };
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
    /** La más reciente primero; se conservan las últimas 20. */
    add(decision: Decision) {
      // Se relee lo guardado para no perder lo que registró otra pestaña.
      const saved = getState().saveFailed ? getState().decisions : load();
      save([decision, ...saved].slice(0, MAX_DECISIONS));
    },
    clear() {
      save([]);
    },
  };
}

export const decisionStore = createDecisionStore(() => window.localStorage);
