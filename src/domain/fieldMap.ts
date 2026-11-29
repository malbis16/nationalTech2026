import type { Plot } from "./models";

export interface MapMarker {
  plot: Plot;
  x: number;
  y: number;
  /** Lado en píxeles: el área del símbolo es proporcional a la superficie. */
  side: number;
}

export interface FieldMapLayout {
  markers: MapMarker[];
  /** Barra de escala de las distancias entre parcelas, no del tamaño de los símbolos. */
  scaleKm: number;
  scalePx: number;
}

const KM_PER_LAT = 110.57;
const KM_PER_LON = 111.32;
const MIN_SPAN_KM = 1;
const MAX_SIDE = 60;
const MIN_SIDE = 16;

/** Ubica las parcelas por sus coordenadas, con el norte arriba. Es un croquis: no conoce linderos. */
export function layoutFieldMap(
  plots: Plot[],
  width: number,
  height: number,
  padding: number,
): FieldMapLayout | null {
  if (plots.length === 0) return null;
  const mean =
    plots.reduce((sum, p) => sum + p.coordinates.latitude, 0) / plots.length;
  const points = plots.map(({ coordinates }) => ({
    east:
      coordinates.longitude * KM_PER_LON * Math.cos((mean * Math.PI) / 180),
    north: coordinates.latitude * KM_PER_LAT,
  }));
  const range = (values: number[]) => {
    const min = Math.min(...values);
    const max = Math.max(...values);
    return { middle: (min + max) / 2, span: max - min };
  };
  const east = range(points.map((p) => p.east));
  const north = range(points.map((p) => p.north));
  const pxPerKm = Math.min(
    (width - 2 * padding) / Math.max(east.span, MIN_SPAN_KM),
    (height - 2 * padding) / Math.max(north.span, MIN_SPAN_KM),
  );
  const largest = Math.max(...plots.map((p) => p.areaHa));

  return {
    markers: plots.map((plot, i) => ({
      plot,
      x: width / 2 + (points[i].east - east.middle) * pxPerKm,
      y: height / 2 - (points[i].north - north.middle) * pxPerKm,
      side: Math.max(MIN_SIDE, MAX_SIDE * Math.sqrt(plot.areaHa / largest)),
    })),
    ...scaleBar(pxPerKm, width / 4),
  };
}

/** El mayor valor 1, 2 o 5 × 10ⁿ que cabe en el ancho disponible. */
function scaleBar(pxPerKm: number, maxPx: number) {
  const maxKm = maxPx / pxPerKm;
  const power = 10 ** Math.floor(Math.log10(maxKm));
  const step = [5, 2, 1].find((s) => s * power <= maxKm) ?? 1;
  const scaleKm = Number((step * power).toPrecision(1));
  return { scaleKm, scalePx: scaleKm * pxPerKm };
}

/** Cuadrado con la superficie real de la parcela, centrado en su punto. No es el lindero. */
export function plotSquare({ areaHa, coordinates }: Plot): [number, number][] {
  const half = Math.sqrt(areaHa / 100) / 2;
  const { latitude, longitude } = coordinates;
  const lat = half / KM_PER_LAT;
  const lon = half / (KM_PER_LON * Math.cos((latitude * Math.PI) / 180));
  return [
    [latitude - lat, longitude - lon],
    [latitude - lat, longitude + lon],
    [latitude + lat, longitude + lon],
    [latitude + lat, longitude - lon],
  ];
}
