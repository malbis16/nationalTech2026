/** Íconos decorativos: siempre acompañan a un texto, que es el que se lee en voz alta. */
const PATHS = {
  check: "M4 10.5l4 4 8-9",
  clock: "M10 3a7 7 0 100 14 7 7 0 000-14zM10 6v4l3 2",
  flag: "M5 17V3M5 4h10l-2.5 3.5L15 11H5",
  flask: "M8 3h4M9 3v5l-4.5 8h11L11 8V3M6.5 13h7",
  rain: "M6 11a3 3 0 010-6 4 4 0 017.5-.5A3.3 3.3 0 0114 11H6zM7 14l-1 3M11 14l-1 3M15 14l-1 3",
  question:
    "M7.5 7.5a2.5 2.5 0 114 2c-1 .7-1.5 1.2-1.5 2.5M10 15.5v.1M10 2a8 8 0 100 16 8 8 0 000-16z",
  warning: "M10 3l8 14H2L10 3zM10 8v4M10 14.5v.1",
  error: "M10 2a8 8 0 100 16 8 8 0 000-16zM7 7l6 6M13 7l-6 6",
  wrench:
    "M13 3a4 4 0 00-3.8 5.3L3.5 14 6 16.5l5.7-5.7A4 4 0 0017 7l-2.5 2.5-2.5-.5-.5-2.5L14 4a4 4 0 00-1-1z",
  ban: "M10 2a8 8 0 100 16 8 8 0 000-16zM4.4 4.4l11.2 11.2",
  spark: "M10 2l1.8 6.2L18 10l-6.2 1.8L10 18l-1.8-6.2L2 10l6.2-1.8L10 2z",
  home: "M3 9l7-6 7 6v8h-4.500v-5h-5v5H3V9z",
  plot: "M3 5l5-2 4 2 5-2v12l-5 2-4-2-5 2V5zM8 3v12M12 5v12",
  truck: "M2 5h9v9H2V5zM11 8h4l3 3v3h-7V8zM5.500 16.500a1.500 1.500 0 100-3 1.500 1.500 0 000 3zM14.500 16.500a1.500 1.500 0 100-3 1.500 1.500 0 000 3z",
  ranking: "M3 5h14M3 10h9M3 15h5",
  calendar: "M3 5h14v12H3V5zM3 9h14M7 3v4M13 3v4",
  columns: "M3 4h6v12H3V4zM11 4h6v12h-6V4z",
  book: "M10 5c-2-1.500-4.500-2-7-2v12c2.500 0 5 .5 7 2 2-1.500 4.500-2 7-2V3c-2.500 0-5 .5-7 2zM10 5v12",
  menu: "M3 6h14M3 10h14M3 14h14",
  close: "M5 5l10 10M15 5L5 15",
  arrow: "M4 10h12M11 5l5 5-5 5",
  sun: "M10 6.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6L16 16M4 16l1.4-1.4M14.6 5.4L16 4",
  moon: "M16.5 12A7 7 0 018 3.5a7 7 0 108.5 8.5z",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  className = "size-4",
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
