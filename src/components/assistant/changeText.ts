import type { Aliases } from "@/domain/assistant/request";
import type { Change } from "@/domain/assistant/response";
import type { Dictionary, Locale } from "@/i18n";
import { fill, formatDay, formatNumber } from "@/i18n/format";

/** Describe un cambio propuesto por la IA con textos propios, no con los del modelo. */
export function changeText(
  change: Change,
  aliases: Aliases,
  t: Dictionary,
  locale: Locale,
): string {
  const texts = t.assistant.changes;
  const name = (id: string) => aliases[id] ?? id;
  const tonnes = formatNumber(change.tonnesPerDay ?? 0, locale);
  switch (change.type) {
    case "plot_order":
      return fill(texts.plot_order, {
        plots: (change.plotIds ?? []).map(name).join(" → "),
      });
    case "skip_dates":
      return fill(texts.skip_dates, {
        dates: (change.dates ?? []).map((d) => formatDay(d, locale)).join("; "),
      });
    case "machine_unavailable":
      return fill(texts.machine_unavailable, {
        machine: name(change.machineId ?? ""),
      });
    default:
      return fill(texts[change.type], { tonnes });
  }
}
