"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { Brand } from "./Brand";
import { Icon, type IconName } from "./icons";
import { LanguageSelector } from "./LanguageSelector";
import { MODULES, NAV_GROUPS } from "./modules";
import { ThemeToggle } from "./ThemeToggle";

function NavLink({
  href,
  label,
  icon,
}: {
  href: string;
  label: string;
  icon: IconName;
}) {
  const active = usePathname() === href;
  const ref = useRef<HTMLAnchorElement>(null);

  // En móvil la navegación se desplaza: la sección actual debe quedar a la vista.
  useEffect(() => {
    if (!active) return;
    const list = ref.current?.closest("nav");
    if (list && ref.current) {
      list.scrollLeft = ref.current.offsetLeft - list.clientWidth / 2;
    }
  }, [active]);

  return (
    <Link
      ref={ref}
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-sm whitespace-nowrap transition-colors lg:min-h-10 ${
        active
          ? "bg-header-hover font-medium text-header-strong"
          : "text-header-muted hover:bg-header-hover hover:text-header-strong"
      }`}
    >
      <Icon name={icon} className="size-[18px]" />
      {label}
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <header className="relative flex shrink-0 flex-col bg-header text-header-foreground lg:sticky lg:top-0 lg:h-dvh lg:w-60">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:block focus:p-3"
        >
          {t.nav.skip}
        </a>
        <div className="flex items-center justify-between gap-3 px-4 pt-4 pb-2 lg:px-5 lg:pt-6 lg:pb-6">
          <Link href="/" className="rounded-lg">
            <Brand />
          </Link>
          <div className="flex lg:hidden">
            <LanguageSelector />
            <ThemeToggle />
          </div>
        </div>
        <nav
          aria-label={t.nav.label}
          className="relative flex gap-1 overflow-x-auto px-3 pb-3 [scrollbar-width:none] lg:flex-1 lg:flex-col lg:gap-6 lg:overflow-y-auto"
        >
          <NavLink href="/" label={t.nav.home} icon="home" />
          {NAV_GROUPS.map((group) => (
            <div key={group} className="flex gap-1 lg:block lg:space-y-1">
              <p className="hidden px-3 pb-1 text-xs text-header-muted lg:block">
                {t.nav.groups[group]}
              </p>
              {MODULES.filter((module) => module.group === group).map(
                ({ id, href, icon }) => (
                  <NavLink
                    key={id}
                    href={href}
                    icon={icon}
                    label={t.modules[id].name}
                  />
                ),
              )}
            </div>
          ))}
        </nav>
        <div className="hidden items-center justify-between border-t border-header-hover px-3 py-3 lg:flex">
          <LanguageSelector />
          <ThemeToggle />
        </div>
      </header>

      <div className="flex min-w-0 flex-1 flex-col">
        <main
          id="contenido"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 outline-none sm:px-6 lg:px-10 lg:py-10"
        >
          {children}
        </main>
        <footer className="mx-auto w-full max-w-6xl px-4 pb-6 text-xs text-muted sm:px-6 lg:px-10">
          {t.app.disclaimer}
        </footer>
      </div>
    </div>
  );
}
