"use client";

import Image from "next/image";
import logo from "@/assets/canalytics-logo.png";
import mini from "@/assets/canalytics-mini.png";
import { useLanguage } from "@/i18n/LanguageProvider";

/** Logo oficial. Sus letras son oscuras: necesita siempre un fondo claro. */
export function Logo({ className }: { className?: string }) {
  const { t } = useLanguage();
  return (
    <Image src={logo} alt={t.app.shortName} loading="eager" className={className} />
  );
}

/** Surcos en perspectiva: fondo decorativo de la portada. */
export function FurrowField({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 300"
      preserveAspectRatio="xMaxYMax slice"
      className={className}
    >
      <g fill="none" className="stroke-header-muted" strokeWidth="1.5">
        {Array.from({ length: 22 }, (_, i) => (
          <path
            key={i}
            opacity={0.15 + i * 0.03}
            d={`M${i * 32 - 60} 310C${i * 26 + 10} 210 ${i * 18 + 120} 120 ${i * 9 + 260} -10`}
          />
        ))}
      </g>
    </svg>
  );
}

/** Encabezado: logo completo en la barra lateral; ícono y nombre en pantallas pequeñas. */
export function Brand() {
  const { t } = useLanguage();
  return (
    <>
      <span className="flex items-center gap-3 lg:hidden">
        <Image src={mini} alt="" className="size-10 shrink-0 rounded-lg" />
        <span className="leading-tight">
          <span className="block font-semibold tracking-tight text-header-strong">
            {t.app.shortName}
          </span>
          <span className="block text-xs text-header-muted">{t.app.crop}</span>
        </span>
      </span>
      <span className="hidden rounded-xl bg-header-strong px-3 py-2.5 lg:block">
        <Logo className="h-auto w-full" />
      </span>
    </>
  );
}
