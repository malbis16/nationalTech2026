"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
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
  onNavigate,
}: {
  href: string;
  label: string;
  icon: IconName;
  onNavigate: () => void;
}) {
  const active = usePathname() === href;

  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-sm transition-colors lg:min-h-10 ${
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
  // Solo afecta a pantallas pequeñas: en escritorio el menú siempre está visible.
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <header
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !open) return;
          close();
          menuButton.current?.focus();
        }}
        onBlur={(event) => {
          // Al salir del encabezado con el teclado, el menú no debe tapar la página.
          const next = event.relatedTarget;
          if (next && !event.currentTarget.contains(next)) close();
        }}
        className="sticky top-0 z-20 flex print:hidden shrink-0 flex-col bg-header text-header-foreground lg:h-dvh lg:w-60"
      >
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:block focus:p-3"
        >
          {t.nav.skip}
        </a>
        <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-3 lg:pt-4 lg:pb-6">
          <Link href="/" onClick={close} className="rounded-lg lg:w-full">
            <Brand />
          </Link>
          <button
            ref={menuButton}
            type="button"
            aria-expanded={open}
            aria-controls="menu-principal"
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            onClick={() => setOpen(!open)}
            className="grid size-11 place-items-center rounded-lg text-header-strong hover:bg-header-hover lg:hidden"
          >
            <Icon name={open ? "close" : "menu"} className="size-6" />
          </button>
        </div>
        <div
          id="menu-principal"
          className={`${
            open ? "flex" : "hidden"
          } absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] flex-col overflow-y-auto overscroll-contain border-t border-header-hover bg-header lg:static lg:flex lg:max-h-none lg:min-h-0 lg:flex-1 lg:border-t-0`}
        >
          <nav
            aria-label={t.nav.label}
            className="flex flex-col gap-4 px-3 py-4 lg:flex-1 lg:gap-6 lg:py-0"
          >
            <NavLink
              href="/"
              label={t.nav.home}
              icon="home"
              onNavigate={close}
            />
            {NAV_GROUPS.map((group) => (
              <div key={group} className="space-y-1">
                <p className="px-3 pb-1 text-xs text-header-muted">
                  {t.nav.groups[group]}
                </p>
                {MODULES.filter((module) => module.group === group).map(
                  ({ id, href, icon }) => (
                    <NavLink
                      key={id}
                      href={href}
                      icon={icon}
                      label={t.modules[id].name}
                      onNavigate={close}
                    />
                  ),
                )}
              </div>
            ))}
            <div className="lg:mt-auto lg:pb-3">
              <NavLink
                href="/manual"
                label={t.nav.manual}
                icon="book"
                onNavigate={close}
              />
            </div>
          </nav>
          <div className="flex items-center justify-between border-t border-header-hover px-3 py-3">
            <LanguageSelector />
            <ThemeToggle />
          </div>
        </div>
      </header>
      {open && (
        <div
          aria-hidden="true"
          onClick={close}
          className="fixed inset-0 z-10 bg-on-header-active/60 lg:hidden"
        />
      )}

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
