"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { LanguageSelector } from "./LanguageSelector";
import { MODULES } from "./modules";

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const pathname = usePathname();

  const links = [
    { href: "/", label: t.nav.home },
    ...MODULES.flatMap(({ id, href }) =>
      href ? [{ href, label: t.modules[id].name }] : [],
    ),
  ];

  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 pt-4 pb-2">
          <div>
            <h1 className="text-xl font-semibold text-brand">{t.app.title}</h1>
            <p className="text-sm text-muted">{t.app.tagline}</p>
          </div>
          <LanguageSelector />
        </div>
        <nav
          aria-label={t.nav.label}
          className="mx-auto flex max-w-5xl flex-wrap gap-x-4 px-4"
        >
          {links.map(({ href, label }) => {
            const active = href === pathname;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`border-b-2 py-2 text-sm ${
                  active
                    ? "border-brand font-semibold text-brand"
                    : "border-transparent text-muted hover:text-foreground"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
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
