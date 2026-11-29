"use client";

import { useLanguage } from "@/i18n/LanguageProvider";

/** Parcela vista desde arriba: surcos que convergen. */
export function BrandMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 36 36" className={className}>
      <rect width="36" height="36" rx="9" className="fill-brand-mark" />
      <g
        fill="none"
        className="stroke-header"
        strokeWidth="2.6"
        strokeLinecap="round"
      >
        <path d="M9 28C10 19 13 12 19 8" />
        <path d="M15.5 28c.8-6.500 3-11.500 8-15" />
        <path d="M22 28c.5-4 2-7 5-9.500" />
      </g>
    </svg>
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

export function Brand() {
  const { t } = useLanguage();
  return (
    <span className="flex items-center gap-3">
      <BrandMark className="size-9 shrink-0" />
      <span className="leading-tight">
        <span className="block font-semibold tracking-tight text-header-strong">
          {t.app.shortName}
        </span>
        <span className="block text-xs text-header-muted">{t.app.crop}</span>
      </span>
    </span>
  );
}
