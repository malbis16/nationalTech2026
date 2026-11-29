"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { themePreference } from "@/services/theme";
import { Icon } from "./icons";

export function ThemeToggle() {
  const { t } = useLanguage();
  const theme = useSyncExternalStore(
    themePreference.subscribe,
    themePreference.get,
    themePreference.getServer,
  );

  // Solo reacciona a cambios: el tema inicial ya lo aplicó el script del documento.
  useEffect(
    () =>
      themePreference.subscribe(() => {
        document.documentElement.dataset.theme = themePreference.get();
      }),
    [],
  );

  const next = theme === "light" ? "dark" : "light";
  const label = t.theme[next];

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => themePreference.set(next)}
      className="grid size-11 place-items-center rounded-md transition-colors hover:bg-header-hover sm:size-10"
    >
      <Icon name={next === "dark" ? "moon" : "sun"} className="size-5" />
    </button>
  );
}
