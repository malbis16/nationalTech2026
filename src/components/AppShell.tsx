"use client";

import type { ReactNode } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { LanguageSelector } from "./LanguageSelector";

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useLanguage();

  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <h1 className="text-xl font-semibold text-brand">{t.app.title}</h1>
            <p className="text-sm text-muted">{t.app.tagline}</p>
          </div>
          <LanguageSelector />
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        {children}
      </main>
      <footer className="border-t border-line px-4 py-4 text-center text-sm text-muted">
        {t.app.disclaimer}
      </footer>
    </>
  );
}
