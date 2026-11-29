import type { Dictionary } from "@/i18n";

interface AppModule {
  id: keyof Dictionary["modules"];
  /** Sin ruta mientras el módulo no esté construido. */
  href?: string;
}

export const MODULES: AppModule[] = [
  { id: "plots", href: "/parcelas" },
  { id: "weather" },
  { id: "priorities" },
  { id: "resources" },
  { id: "planning" },
  { id: "assistant" },
];
