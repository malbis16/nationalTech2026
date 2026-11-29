import type { Plot, PlotStatus, Scenario } from "./models";

export function createEmptyScenario(): Scenario {
  return {
    version: 1,
    plots: [],
    machines: [],
    logistics: {
      transportTPerDay: null,
      millReceptionTPerDay: null,
      origin: "user",
    },
  };
}

export function isEmptyScenario(scenario: Scenario): boolean {
  return (
    scenario.plots.length === 0 &&
    scenario.machines.length === 0 &&
    scenario.logistics.transportTPerDay === null &&
    scenario.logistics.millReceptionTPerDay === null
  );
}

/** Agrega la parcela, o reemplaza la que tiene el mismo id conservando su posición. */
export function savePlot(scenario: Scenario, plot: Plot): Scenario {
  const exists = scenario.plots.some((p) => p.id === plot.id);
  return {
    ...scenario,
    plots: exists
      ? scenario.plots.map((p) => (p.id === plot.id ? plot : p))
      : [...scenario.plots, plot],
  };
}

export function removePlot(scenario: Scenario, plotId: string): Scenario {
  return {
    ...scenario,
    plots: scenario.plots.filter((plot) => plot.id !== plotId),
  };
}

export function areaByStatus(plots: Plot[]): Record<PlotStatus, number> {
  const totals: Record<PlotStatus, number> = {
    follow_up: 0,
    enabled: 0,
    harvested: 0,
  };
  for (const plot of plots) totals[plot.status] += plot.areaHa;
  return totals;
}
