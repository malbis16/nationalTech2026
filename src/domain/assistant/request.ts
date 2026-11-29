import { z } from "zod";
import { forecastSchema, scenarioSchema, type Scenario } from "../models";
import type { ForecastsByPlot } from "../priority";

export const MAX_QUESTION = 300;

export const assistantRequestSchema = z
  .object({
    locale: z.enum(["es", "en"]),
    today: z.iso.date(),
    question: z.string().trim().min(1).max(MAX_QUESTION).nullable(),
    scenario: scenarioSchema,
    forecasts: z.record(z.string(), forecastSchema.nullable()),
  })
  .refine(
    ({ scenario }) =>
      scenario.plots.length <= 30 && scenario.machines.length <= 20,
    "scenario_too_large",
  );

export type AssistantRequest = z.infer<typeof assistantRequestSchema>;

/** Nombre real de cada alias; se queda en el navegador. */
export type Aliases = Record<string, string>;

const NOWHERE = { latitude: 0, longitude: 0 };

/**
 * Prepara la solicitud sin nombres ni ubicaciones: parcelas y cosechadoras pasan a ser P1, P2, M1…
 * También reemplaza en la pregunta los nombres que coincidan con los registrados.
 */
export function anonymizeRequest(input: {
  locale: "es" | "en";
  today: string;
  question: string | null;
  scenario: Scenario;
  forecasts: ForecastsByPlot;
}): { request: AssistantRequest; aliases: Aliases } {
  const aliases: Aliases = {};
  const forecasts: ForecastsByPlot = {};

  const plots = input.scenario.plots.map((plot, i) => {
    const id = `P${i + 1}`;
    aliases[id] = plot.name;
    const forecast = input.forecasts[plot.id] ?? null;
    forecasts[id] = forecast && { ...forecast, coordinates: NOWHERE };
    return { ...plot, id, name: id, coordinates: NOWHERE };
  });
  const machines = input.scenario.machines.map((machine, i) => {
    const id = `M${i + 1}`;
    aliases[id] = machine.name;
    return { ...machine, id, name: id };
  });

  return {
    aliases,
    request: {
      locale: input.locale,
      today: input.today,
      question: input.question && hideNames(input.question, aliases),
      scenario: { ...input.scenario, plots, machines },
      forecasts,
    },
  };
}

function hideNames(text: string, aliases: Aliases): string {
  // Primero los más largos, para que «Norte 2» no quede como «[P1] 2».
  return Object.entries(aliases)
    .sort(([, a], [, b]) => b.length - a.length)
    .reduce(
      (result, [alias, name]) =>
        result.replace(
          new RegExp(
            `(?<![\\p{L}\\p{N}])${escapeRegExp(name)}(?![\\p{L}\\p{N}])`,
            "giu",
          ),
          () => `[${alias}]`,
        ),
      text,
    );
}

/** Devuelve los nombres reales al texto de la IA. */
export function showNames(text: string, aliases: Aliases): string {
  return text.replace(/\[([PM]\d+)\]|\b([PM]\d+)\b/g, (match, a, b) =>
    Object.hasOwn(aliases, a ?? b) ? aliases[a ?? b] : match,
  );
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
