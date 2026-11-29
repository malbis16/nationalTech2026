"use client";

import { LOCALES } from "@/i18n";
import { useLanguage } from "@/i18n/LanguageProvider";

export function LanguageSelector() {
  const { locale, t, setLocale } = useLanguage();

  return (
    <div role="group" aria-label={t.language.label} className="flex gap-1">
      {LOCALES.map((option) => {
        const active = option === locale;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => setLocale(option)}
            className={`min-h-11 min-w-11 rounded-md px-3 text-sm font-medium uppercase transition-colors sm:min-h-10 sm:min-w-10 ${
              active
                ? "bg-header-muted text-on-header-active"
                : "hover:bg-header-hover"
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
