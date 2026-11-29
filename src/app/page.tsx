"use client";

import { useLanguage } from "@/i18n/LanguageProvider";

const MODULES = [
  "plots",
  "weather",
  "priorities",
  "machinery",
  "planning",
  "assistant",
] as const;

export default function HomePage() {
  const { t } = useLanguage();

  return (
    <section aria-labelledby="modules-title">
      <h2 id="modules-title" className="mb-4 text-lg font-semibold">
        {t.home.modulesTitle}
      </h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MODULES.map((id) => (
          <li key={id} className="rounded-lg border border-line bg-surface p-4">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-semibold">{t.modules[id].name}</h3>
              <span className="text-xs text-muted">{t.home.statusPending}</span>
            </div>
            <p className="mt-1 text-sm text-muted">
              {t.modules[id].description}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
