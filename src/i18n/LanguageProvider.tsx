"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createPreference } from "@/services/preference";
import {
  DEFAULT_LOCALE,
  dictionaries,
  LOCALES,
  type Dictionary,
  type Locale,
} from ".";

const localePreference = createPreference<Locale>({
  key: "planificador-cosecha:locale",
  values: LOCALES,
  fallback: DEFAULT_LOCALE,
});

interface LanguageContextValue {
  locale: Locale;
  t: Dictionary;
  setLocale: (locale: Locale) => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(
    localePreference.subscribe,
    localePreference.get,
    localePreference.getServer,
  );

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo(
    () => ({
      locale,
      t: dictionaries[locale],
      setLocale: localePreference.set,
    }),
    [locale],
  );

  return (
    <LanguageContext value={value}>
      {/* React lo lleva a <head>: así el título sigue al idioma elegido. */}
      <title>{value.t.app.title}</title>
      {children}
    </LanguageContext>
  );
}

export function useLanguage(): LanguageContextValue {
  const value = useContext(LanguageContext);
  if (!value) {
    throw new Error("useLanguage debe usarse dentro de LanguageProvider");
  }
  return value;
}
