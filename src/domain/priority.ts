import { addDays, daysBetween } from "./dates";
import type { Forecast, Plot, Scenario } from "./models";
import { harvestCapacity } from "./scenario";

/**
 * Fórmula de prioridad aprobada por el participante. Pesos y topes son supuestos del proyecto, sin
 * respaldo agronómico. La edad y el °Brix no puntúan: son informativos.
 */
export const PRIORITY = {
  weights: { rain: 50, wait: 35, fit: 15 },
  rainWindowDays: 3,
  rainCapMm: 30,
  waitCapDays: 10,
} as const;

export type FactorName = keyof typeof PRIORITY.weights;

export interface Factor {
  points: number;
  max: number;
  /** mm esperados, días de espera o fracción que cabe en una jornada; null si falta el dato. */
  value: number | null;
}

export interface RankedPlot {
  plot: Plot;
  score: number;
  factors: Record<FactorName, Factor>;
  missing: FactorName[];
}

export interface Ranking {
  ranked: RankedPlot[];
  /** Parcelas que no compiten porque no están habilitadas. */
  blocked: Plot[];
}

/** Pronóstico por id de parcela. */
export type ForecastsByPlot = Record<string, Forecast | null>;

const round1 = (value: number) => Math.round(value * 10) / 10;

/** Lluvia de hoy y los días siguientes ponderada por su probabilidad; null si falta algún día. */
export function expectedRainMm(
  forecast: Forecast | null,
  today: string,
): number | null {
  if (!forecast) return null;
  let total = 0;
  for (let offset = 0; offset < PRIORITY.rainWindowDays; offset++) {
    const date = addDays(today, offset);
    const day = forecast.days.find((d) => d.date === date);
    if (
      !day ||
      day.precipitationMm === null ||
      day.precipitationProbabilityPct === null
    ) {
      return null;
    }
    total += (day.precipitationMm * day.precipitationProbabilityPct) / 100;
  }
  return total;
}

function factor(name: FactorName, value: number | null, fraction: number): Factor {
  const max = PRIORITY.weights[name];
  const clamped = Math.min(1, Math.max(0, fraction));
  // Un dato faltante suma 0 y se avisa; nunca se estima.
  return { value, max, points: value === null ? 0 : round1(clamped * max) };
}

export function rankPlots(
  scenario: Scenario,
  forecasts: ForecastsByPlot,
  today: string,
): Ranking {
  const { availableHaPerDay } = harvestCapacity(scenario);

  const ranked = scenario.plots
    .filter((plot) => plot.status === "enabled")
    .map((plot): RankedPlot => {
      const rain = expectedRainMm(forecasts[plot.id] ?? null, today);
      const wait =
        plot.enabledSince === null
          ? null
          : Math.max(0, daysBetween(plot.enabledSince, today));
      const fit = Math.min(1, availableHaPerDay / plot.areaHa);

      const factors = {
        rain: factor("rain", rain, (rain ?? 0) / PRIORITY.rainCapMm),
        wait: factor("wait", wait, (wait ?? 0) / PRIORITY.waitCapDays),
        fit: factor("fit", fit, fit),
      };
      return {
        plot,
        factors,
        score: round1(
          factors.rain.points + factors.wait.points + factors.fit.points,
        ),
        missing: (Object.keys(factors) as FactorName[]).filter(
          (name) => factors[name].value === null,
        ),
      };
    })
    .sort(compareRanked);

  return {
    ranked,
    blocked: scenario.plots.filter((plot) => plot.status !== "enabled"),
  };
}

/** Desempate reproducible: mayor puntaje, más tiempo esperando, nombre, id. */
function compareRanked(a: RankedPlot, b: RankedPlot): number {
  return (
    b.score - a.score ||
    (b.factors.wait.value ?? -1) - (a.factors.wait.value ?? -1) ||
    a.plot.name.localeCompare(b.plot.name, "es") ||
    a.plot.id.localeCompare(b.plot.id, "es")
  );
}
