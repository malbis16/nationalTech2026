import type { Scenario } from "@/domain/models";
import type { Conflict } from "@/domain/planner";
import type { Dictionary, Locale } from "@/i18n";
import { fill, formatDay, formatNumber } from "@/i18n/format";

/** Texto predefinido de cada conflicto: es la explicación del modo sin IA. */
export function conflictText(
  conflict: Conflict,
  scenario: Scenario,
  t: Dictionary,
  locale: Locale,
): string {
  const texts = t.planning.conflicts;
  const n = (value: number) => formatNumber(value, locale);
  const plot = (id: string) =>
    scenario.plots.find((p) => p.id === id)?.name ?? id;
  const machine = (id: string) =>
    scenario.machines.find((m) => m.id === id)?.name ?? id;

  switch (conflict.type) {
    case "machinery_deficit":
      return fill(texts.machinery_deficit, {
        enabled: n(conflict.enabledHa),
        available: n(conflict.availableHa),
        deficit: n(conflict.deficitHa),
      });
    case "transport_deficit":
    case "reception_deficit": {
      const text = fill(texts[conflict.type], {
        potential: n(conflict.potentialT),
        limit: n(conflict.limitT),
        deficit: n(conflict.deficitT),
      });
      return conflict.partial ? `${text} ${texts.partial}` : text;
    }
    case "machine_out":
      return fill(texts.machine_out, {
        machine: machine(conflict.machineId),
        status: t.resources.status[conflict.status].toLocaleLowerCase(locale),
      });
    case "yield_missing":
      return fill(texts.yield_missing, { plot: plot(conflict.plotId) });
    case "rain_alert":
    case "weather_unknown":
      return fill(texts[conflict.type], {
        plot: plot(conflict.plotId),
        dates: conflict.dates.map((d) => formatDay(d, locale)).join("; "),
      });
    case "pending_area":
      return fill(texts.pending_area, {
        plot: plot(conflict.plotId),
        ha: n(conflict.ha),
      });
    default:
      return texts[conflict.type];
  }
}
