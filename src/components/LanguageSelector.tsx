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
            className={`rounded px-3 py-1.5 text-sm font-medium uppercase ${
              active ? "bg-brand text-on-brand" : "hover:bg-surface-strong"
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
