interface PreferenceOptions<T extends string> {
  key: string;
  values: readonly T[];
  fallback: T;
  getStorage?: () => Pick<Storage, "getItem" | "setItem">;
}

/** Preferencia de este navegador (idioma, tema) compatible con useSyncExternalStore. */
export function createPreference<T extends string>({
  key,
  values,
  fallback,
  getStorage = () => window.localStorage,
}: PreferenceOptions<T>) {
  // Respaldo: la preferencia sigue funcionando si localStorage está bloqueado.
  let memory = fallback;
  const listeners = new Set<() => void>();

  return {
    get(): T {
      try {
        const stored = getStorage().getItem(key) as T;
        return values.includes(stored) ? stored : memory;
      } catch {
        return memory;
      }
    },

    getServer: (): T => fallback,

    set(value: T) {
      memory = value;
      try {
        getStorage().setItem(key, value);
      } catch {
        // Sin persistencia: se mantiene el valor en memoria.
      }
      listeners.forEach((listener) => listener());
    },

    /** Avisa de cambios hechos aquí o en otra pestaña. */
    subscribe(listener: () => void) {
      listeners.add(listener);
      window.addEventListener("storage", listener);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", listener);
      };
    },
  };
}
