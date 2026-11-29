"use client";

import "leaflet/dist/leaflet.css";
import type * as Leaflet from "leaflet";
import { useEffect, useRef, useState } from "react";
import { plotSquare } from "@/domain/fieldMap";
import type { Plot } from "@/domain/models";
import type { RankedPlot } from "@/domain/priority";
import { formatNumber } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";
import { FieldMap } from "./FieldMap";

// Sentinel-2 sin nubes (EOX), CC BY-NC-SA 4.0: uso no comercial con atribución visible.
const TILES =
  "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/g/{z}/{y}/{x}.jpg";
const ATTRIBUTION =
  '<a href="https://cloudless.eox.at" target="_blank" rel="noreferrer">EOxCloudless</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2024)';
const CLOSE_ZOOM = 14.25;
const MAX_FIT_ZOOM = 13.5;

const NONE: RankedPlot[] = [];

interface Props {
  plots: Plot[];
  ranked?: RankedPlot[];
  /** Parcela enfocada; null muestra todas. */
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  className?: string;
}

/** El nombre lo escribe la persona usuaria: se inserta como texto, nunca como HTML. */
function pinElement(
  plot: Plot,
  position: number | null,
  detail: string,
  selected: boolean,
) {
  const pin = document.createElement("div");
  pin.className = `map-pin${position === 1 ? " map-pin-first" : ""}${
    position === null ? " map-pin-idle" : ""
  }${selected ? " map-pin-selected" : ""}`;
  const mark = document.createElement("span");
  mark.className = "map-pin-mark";
  mark.textContent = position === null ? "" : String(position);
  const label = document.createElement("span");
  label.className = "map-pin-label";
  const name = document.createElement("strong");
  name.textContent = plot.name;
  const extra = document.createElement("span");
  extra.textContent = detail;
  label.append(name, extra);
  pin.append(mark, label);
  return pin;
}

export function SatelliteMap({
  plots,
  ranked = NONE,
  selectedId,
  onSelect,
  className = "h-80",
}: Props) {
  const { locale, t } = useLanguage();
  const container = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<{
    L: typeof Leaflet;
    map: Leaflet.Map;
  } | null>(null);
  const [failed, setFailed] = useState(false);
  const { zoomIn, zoomOut } = t.map;

  useEffect(() => {
    let map: Leaflet.Map | null = null;
    let cancelled = false;
    let loaded = false;

    void import("leaflet").then(
      ({ default: L }) => {
        if (cancelled || !container.current) return;
        map = L.map(container.current, {
          zoomControl: false,
          // La rueda y el dedo siguen desplazando la página.
          scrollWheelZoom: false,
          dragging: !L.Browser.mobile,
          attributionControl: false,
          zoomSnap: 0.25,
          maxZoom: 15,
        });
        L.control.attribution({ prefix: false }).addTo(map);
        L.control
          .zoom({ position: "topright", zoomInTitle: zoomIn, zoomOutTitle: zoomOut })
          .addTo(map);
        L.control.scale({ imperial: false }).addTo(map);
        L.tileLayer(TILES, { maxNativeZoom: 14, attribution: ATTRIBUTION })
          .on("tileload", () => {
            loaded = true;
          })
          // Sin conexión se muestra el croquis.
          .on("tileerror", () => {
            if (!loaded && !cancelled) setFailed(true);
          })
          .addTo(map);
        setView({ L, map });
      },
      () => {
        if (!cancelled) setFailed(true);
      },
    );

    return () => {
      cancelled = true;
      map?.remove();
      setView(null);
    };
  }, [zoomIn, zoomOut]);

  // Encuadre: todas las parcelas o la elegida.
  useEffect(() => {
    if (!view || plots.length === 0) return;
    const { L, map } = view;
    const animate = !window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;
    const selected = plots.find((plot) => plot.id === selectedId);
    if (selected) {
      const { latitude, longitude } = selected.coordinates;
      if (animate) map.flyTo([latitude, longitude], CLOSE_ZOOM, { duration: 1.2 });
      else map.setView([latitude, longitude], CLOSE_ZOOM, { animate: false });
      return;
    }
    const bounds = L.latLngBounds(
      plots.map(({ coordinates }) => [
        coordinates.latitude,
        coordinates.longitude,
      ]),
    );
    const fit = {
      maxZoom: MAX_FIT_ZOOM,
      paddingTopLeft: L.point(40, 56),
      // Los rótulos salen hacia la derecha del punto.
      paddingBottomRight: L.point(140, 56),
    };
    const positioned = map.getZoom() !== undefined;
    if (positioned && animate) map.flyToBounds(bounds, { ...fit, duration: 1 });
    else map.fitBounds(bounds, { ...fit, animate: false });
  }, [view, plots, selectedId]);

  useEffect(() => {
    if (!view) return;
    const { L, map } = view;
    const layer = L.layerGroup().addTo(map);
    for (const plot of plots) {
      const index = ranked.findIndex((item) => item.plot.id === plot.id);
      const position = index < 0 ? null : index + 1;
      const selected = plot.id === selectedId;
      const { latitude, longitude } = plot.coordinates;
      L.polygon(plotSquare(plot), {
        interactive: false,
        color: "#f3f6f2",
        opacity: position === null ? 0.6 : 1,
        weight: selected ? 3 : 2,
        fillColor: "#f3f6f2",
        fillOpacity: position === null ? 0.08 : 0.2,
      }).addTo(layer);
      const detail =
        position === null
          ? t.plots.status[plot.status]
          : `${formatNumber(ranked[index].score, locale)} ${t.map.points}`;
      const marker = L.marker([latitude, longitude], {
        icon: L.divIcon({
          className: "",
          html: pinElement(plot, position, detail, selected),
          iconSize: [0, 0],
        }),
        zIndexOffset: position === null ? 0 : 1000 - position,
      })
        .on("click", () => onSelect(selected ? null : plot.id))
        .addTo(layer);
      marker
        .getElement()
        ?.setAttribute("aria-label", `${plot.name}, ${detail}`);
    }
    return () => {
      layer.remove();
    };
  }, [view, plots, ranked, selectedId, onSelect, locale, t]);

  if (failed) {
    return (
      <div>
        <FieldMap
          plots={plots}
          positions={Object.fromEntries(
            ranked.map((item, i) => [item.plot.id, i + 1]),
          )}
        />
        <p className="mt-2 text-xs text-muted">{t.map.offline}</p>
      </div>
    );
  }

  return (
    <figure className="panel overflow-hidden">
      <div className="relative isolate">
        <div
          ref={container}
          role="group"
          aria-label={t.map.title}
          className={`satellite z-0 w-full bg-header ${className}`}
        />
        {selectedId !== null && (
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="absolute top-3 left-3 z-10 min-h-11 rounded-lg bg-header px-4 text-sm font-medium text-header-strong shadow-md hover:bg-header-hover"
          >
            {t.map.showAll}
          </button>
        )}
      </div>
      <figcaption className="border-t border-line px-4 py-3 text-xs text-muted">
        {t.map.satelliteNote}
      </figcaption>
    </figure>
  );
}
