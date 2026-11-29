import type { Dictionary } from "@/i18n";

interface AppModule {
  id: keyof Dictionary["modules"];
  /** Sin ruta mientras el módulo no esté construido. */
  href?: string;
}

export const MODULES: AppModule[] = [
  { id: "plots", href: "/parcelas" },
  { id: "weather", href: "/clima" },
  { id: "priorities", href: "/prioridades" },
  { id: "resources", href: "/recursos" },
  { id: "planning", href: "/planificacion" },
  { id: "assistant", href: "/asistente" },
  { id: "comparison", href: "/comparacion" },
];
