"use client";

import { useId } from "react";
import { layoutFieldMap } from "@/domain/fieldMap";
import type { Plot } from "@/domain/models";
import { formatNumber } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";

const WIDTH = 360;
const HEIGHT = 300;
const PADDING = 56;
// Sobrepasa el dibujo para cubrir también pantallas anchas.
const GRID = Array.from({ length: 24 }, (_, i) => (i - 8) * 60);

const shorten = (name: string) =>
  name.length > 18 ? `${name.slice(0, 17)}…` : name;

/** Croquis con las coordenadas registradas. La lista de parcelas es la versión accesible. */
export function FieldMap({
  plots,
  positions = {},
}: {
  plots: Plot[];
  /** Puesto de prioridad por id de parcela. */
  positions?: Record<string, number>;
}) {
  const { locale, t } = useLanguage();
  const id = useId();
  const layout = layoutFieldMap(plots, WIDTH, HEIGHT, PADDING);
  if (!layout) return null;
  // Las más grandes primero, para que no tapen a las pequeñas.
  const markers = layout.markers.toSorted((a, b) => b.side - a.side);

  return (
    <figure className="panel overflow-hidden">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`${t.map.title}: ${plots.map((p) => p.name).join(", ")}`}
        className="block max-h-80 w-full bg-field font-mono xl:max-h-none"
      >
        <defs>
          <pattern
            id={`${id}-rows`}
            width="5"
            height="5"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(28)"
          >
            <path d="M0 0v5" className="stroke-background" strokeWidth="1.5" opacity="0.45" />
          </pattern>
          <pattern
            id={`${id}-idle`}
            width="5"
            height="5"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(28)"
          >
            <path d="M0 0v5" className="stroke-control" strokeWidth="1.5" opacity="0.55" />
          </pattern>
        </defs>
        {GRID.map((v) => (
          <path
            key={v}
            d={`M${v} -480V960M-480 ${v}H960`}
            className="stroke-line"
            strokeWidth="1"
          />
        ))}

        {markers.map(({ plot, x, y, side }) => {
          const enabled = plot.status === "enabled";
          const labelLeft = x > WIDTH * 0.6;
          const labelX = labelLeft ? x - side / 2 - 8 : x + side / 2 + 8;
          const position = positions[plot.id];
          return (
            <g key={plot.id}>
              <title>{`${plot.name} · ${formatNumber(plot.areaHa, locale)} ha · ${t.plots.status[plot.status]}`}</title>
              <g transform={`rotate(-8 ${x} ${y})`}>
                <rect
                  x={x - side / 2}
                  y={y - side / 2}
                  width={side}
                  height={side}
                  rx="4"
                  className={
                    enabled
                      ? "fill-growth stroke-surface"
                      : "fill-surface stroke-control"
                  }
                  strokeWidth={enabled ? 2 : 1.5}
                  strokeDasharray={
                    plot.status === "harvested" ? "3 3" : undefined
                  }
                />
                {plot.status !== "harvested" && (
                  <rect
                    x={x - side / 2}
                    y={y - side / 2}
                    width={side}
                    height={side}
                    rx="4"
                    fill={`url(#${id}-${enabled ? "rows" : "idle"})`}
                  />
                )}
              </g>
              {position && (
                <>
                  <circle cx={x} cy={y} r="11" className="fill-header" />
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    className="fill-header-foreground text-[12px] font-semibold"
                  >
                    {position}
                  </text>
                </>
              )}
              <text
                x={labelX}
                y={y - 2}
                textAnchor={labelLeft ? "end" : "start"}
                className="fill-foreground stroke-field font-sans text-[13px] font-semibold"
                strokeWidth="3"
                paintOrder="stroke"
              >
                {shorten(plot.name)}
              </text>
              <text
                x={labelX}
                y={y + 13}
                textAnchor={labelLeft ? "end" : "start"}
                className="fill-muted stroke-field text-[11px]"
                strokeWidth="3"
                paintOrder="stroke"
              >
                {formatNumber(plot.areaHa, locale)} ha
              </text>
            </g>
          );
        })}

        <g className="stroke-muted" strokeWidth="1.5" fill="none">
          <path d={`M16 ${HEIGHT - 20}v5h${layout.scalePx}v-5`} />
          <path d={`M${WIDTH - 22} 34V16m-5 6 5-7 5 7`} />
        </g>
        <text x="16" y={HEIGHT - 26} className="fill-muted text-[11px]">
          {formatNumber(layout.scaleKm, locale)} km
        </text>
        <text
          x={WIDTH - 22}
          y="46"
          textAnchor="middle"
          className="fill-muted text-[11px]"
        >
          N
        </text>
      </svg>
      <figcaption className="border-t border-line px-4 py-3 text-xs text-muted">
        {t.map.note}
      </figcaption>
    </figure>
  );
}
