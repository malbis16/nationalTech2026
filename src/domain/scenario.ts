import type {
  Logistics,
  Machine,
  Plot,
  PlotStatus,
  Scenario,
} from "./models";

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

/** Agrega el elemento, o reemplaza el que tiene el mismo id conservando su posición. */
function upsert<T extends { id: string }>(items: T[], item: T): T[] {
  return items.some((i) => i.id === item.id)
    ? items.map((i) => (i.id === item.id ? item : i))
    : [...items, item];
}

export function savePlot(scenario: Scenario, plot: Plot): Scenario {
  return { ...scenario, plots: upsert(scenario.plots, plot) };
}

export function removePlot(scenario: Scenario, plotId: string): Scenario {
  return {
    ...scenario,
    plots: scenario.plots.filter((plot) => plot.id !== plotId),
  };
}

export function saveMachine(scenario: Scenario, machine: Machine): Scenario {
  return { ...scenario, machines: upsert(scenario.machines, machine) };
}

export function removeMachine(scenario: Scenario, machineId: string): Scenario {
  return {
    ...scenario,
    machines: scenario.machines.filter((machine) => machine.id !== machineId),
  };
}

export function saveLogistics(
  scenario: Scenario,
  logistics: Logistics,
): Scenario {
  return { ...scenario, logistics };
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

/**
 * Indicadores de capacidad del documento de contexto. Son teóricos: suponen una jornada completa de
 * cada equipo disponible y no consideran clima, transporte ni recepción.
 */
export function hasSimulatedData(scenario: Scenario): boolean {
  return [...scenario.plots, ...scenario.machines, scenario.logistics].some(
    (item) => item.origin === "simulated",
  );
}

export function harvestCapacity(scenario: Scenario) {
  const availableHaPerDay = scenario.machines
    .filter((machine) => machine.status === "available")
    .reduce((sum, machine) => sum + machine.capacityHaPerDay, 0);
  const enabledHa = areaByStatus(scenario.plots).enabled;
  return {
    availableHaPerDay,
    enabledHa,
    deficitHa: Math.max(0, enabledHa - availableHaPerDay),
  };
}
