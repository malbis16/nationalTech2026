import type { Dictionary, Locale } from ".";

const TAGS: Record<Locale, string> = { es: "es-BO", en: "en-US" };

export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(TAGS[locale], {
    maximumFractionDigits: 2,
    // Sin separador de miles, igual que lo piden los formularios.
    useGrouping: false,
  }).format(value);
}

/** Formatea una fecha AAAA-MM-DD sin desplazarla por la zona horaria. */
export function formatDate(isoDate: string, locale: Locale): string {
  return new Intl.DateTimeFormat(TAGS[locale], {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

export function errorText(code: string, t: Dictionary): string {
  return code in t.errors
    ? t.errors[code as keyof Dictionary["errors"]]
    : t.errors.unknown;
}

/** Día corto, por ejemplo «dom, 29 nov». */
export function formatDay(isoDate: string, locale: Locale): string {
  return new Intl.DateTimeFormat(TAGS[locale], {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

/** Fecha y hora en horario de Bolivia. */
export function formatDateTime(isoDateTime: string, locale: Locale): string {
  return new Intl.DateTimeFormat(TAGS[locale], {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/La_Paz",
  }).format(new Date(isoDateTime));
}

/** Reemplaza {clave} por su valor en un texto del diccionario. */
export function fill(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key) =>
    key in values ? String(values[key]) : match,
  );
}
