import type { Dictionary } from "@/i18n";
import type { IconName } from "./icons";

/** El orden sigue el trabajo: registrar, decidir y analizar. */
export const NAV_GROUPS = ["data", "decide", "analyze"] as const;

interface AppModule {
  id: keyof Dictionary["modules"];
  href: string;
  group: (typeof NAV_GROUPS)[number];
  icon: IconName;
}

export const MODULES: AppModule[] = [
  { id: "plots", href: "/parcelas", group: "data", icon: "plot" },
  { id: "weather", href: "/clima", group: "data", icon: "rain" },
  { id: "resources", href: "/recursos", group: "data", icon: "truck" },
  { id: "priorities", href: "/prioridades", group: "decide", icon: "ranking" },
  { id: "planning", href: "/planificacion", group: "decide", icon: "calendar" },
  { id: "assistant", href: "/asistente", group: "analyze", icon: "spark" },
  { id: "comparison", href: "/comparacion", group: "analyze", icon: "columns" },
];
