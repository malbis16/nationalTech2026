"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { LanguageSelector } from "./LanguageSelector";
import { MODULES } from "./modules";
import { ThemeToggle } from "./ThemeToggle";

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
      <header className="bg-header text-header-foreground">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:block focus:p-3"
        >
          {t.nav.skip}
        </a>
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 pt-4 pb-2">
          <div>
            <h1 className="text-xl font-semibold">{t.app.title}</h1>
            <p className="text-sm text-header-muted">{t.app.tagline}</p>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSelector />
            <ThemeToggle />
          </div>
        </div>
        <nav
          aria-label={t.nav.label}
          className="mx-auto flex max-w-5xl flex-wrap gap-x-5 px-4"
        >
          {links.map(({ href, label }) => {
            const active = href === pathname;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`border-b-4 py-2.5 text-sm transition-colors ${
                  active
                    ? "border-header-foreground font-semibold"
                    : "border-transparent text-header-muted hover:text-header-foreground"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main
        id="contenido"
        tabIndex={-1}
        className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 outline-none"
      >
        {children}
      </main>
      <footer className="border-t border-line px-4 py-4 text-center text-sm text-muted">
        {t.app.disclaimer}
      </footer>
    </>
  );
}
