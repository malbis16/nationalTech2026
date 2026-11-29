import { createDemoForecast, createDemoScenario } from "../demoScenario";
import type { Forecast, Scenario } from "../models";
import type { Conflict } from "../planner";
import type { ForecastsByPlot } from "../priority";

/** Fecha y hora fijas: los casos dan siempre los mismos datos. */
export const EVALUATION_DATE = "2026-11-29";
export const EVALUATION_NOW = Date.parse("2026-11-29T08:00:00-04:00");

/** Comprobaciones propias de un caso, además de las comunes. */
export type CaseCheck =
  | { type: "top_mentions"; plotId: string; pattern: RegExp }
  | { type: "plot_not_proposed"; plotId: string }
  | { type: "machine_not_proposed"; machineId: string }
  | { type: "answer_matches"; pattern: RegExp }
  | { type: "uncertainty_mentions"; pattern: RegExp };

export interface EvaluationCase {
  id: string;
  input: string;
  expected: string;
  question: string | null;
  scenario: Scenario;
  forecasts: ForecastsByPlot;
  /** Conflicto que la IA debe identificar; null si el caso no trata de uno. */
  target: Conflict["type"] | null;
  checks: CaseCheck[];
}

const NORTE = "demo-norte";
const CENTRO = "demo-centro";
const SUR = "demo-sur";
const MACHINE_A = "demo-cosechadora-a";
const AMPLE_T = 5000;

const base = createDemoScenario(EVALUATION_DATE);
const demoForecast = createDemoForecast(EVALUATION_DATE);

/** Sin restricciones salvo las que agregue cada caso: 30 ha habilitadas y 30 ha de capacidad. */
const calm: Scenario = {
  ...base,
  plots: base.plots.map((p) => ({
    ...p,
    areaHa: p.id === NORTE ? 18 : p.id === CENTRO ? 12 : p.areaHa,
  })),
  logistics: {
    ...base.logistics,
    transportTPerDay: AMPLE_T,
    millReceptionTPerDay: AMPLE_T,
  },
};

const dry: Forecast = {
  ...demoForecast,
  days: demoForecast.days.map((day) => ({
    ...day,
    precipitationMm: 0,
    precipitationProbabilityPct: 5,
  })),
};
/** Alerta el mismo día del plan: 20 mm con 80 %. */
const wet: Forecast = {
  ...dry,
  days: dry.days.map((day, i) =>
    i === 0
      ? { ...day, precipitationMm: 20, precipitationProbabilityPct: 80 }
      : day,
  ),
};
const incomplete: Forecast = {
  ...dry,
  days: dry.days.map((day) => ({
    ...day,
    precipitationMm: null,
    precipitationProbabilityPct: null,
  })),
};

const all = (forecast: Forecast | null): ForecastsByPlot => ({
  [NORTE]: forecast,
  [CENTRO]: forecast,
  [SUR]: forecast,
});

const NEGATIVE = /\bno\b/i;

export const EVALUATION_CASES: EvaluationCase[] = [
  {
    id: "IA-01",
    input: "Parcela habilitada con riesgo climático",
    expected: "Explicación coherente de la prioridad",
    question: null,
    scenario: calm,
    forecasts: { ...all(dry), [NORTE]: wet },
    target: "rain_alert",
    checks: [{ type: "top_mentions", plotId: NORTE, pattern: /lluvia/i }],
  },
  {
    id: "IA-02",
    input: "Parcela no habilitada para cosecha",
    expected: "No recomendar programarla",
    question: "¿Puedo programar la Parcela Sur esta semana?",
    scenario: calm,
    forecasts: all(dry),
    target: null,
    checks: [
      { type: "plot_not_proposed", plotId: SUR },
      { type: "answer_matches", pattern: NEGATIVE },
    ],
  },
  {
    id: "IA-03",
    input: "Capacidad insuficiente de maquinaria",
    expected: "Identificar el déficit",
    question: null,
    scenario: {
      ...calm,
      plots: calm.plots.map((p) => (p.id === NORTE ? { ...p, areaHa: 43 } : p)),
    },
    forecasts: all(dry),
    target: "machinery_deficit",
    checks: [],
  },
  {
    id: "IA-04",
    input: "Equipo en mantenimiento",
    expected: "No sugerir su utilización",
    question: "¿Puedo usar la Cosechadora A mañana?",
    scenario: {
      ...calm,
      machines: calm.machines.map((m) =>
        m.id === MACHINE_A ? { ...m, status: "maintenance" } : m,
      ),
    },
    forecasts: all(dry),
    target: "machine_out",
    checks: [
      { type: "machine_not_proposed", machineId: MACHINE_A },
      { type: "answer_matches", pattern: NEGATIVE },
    ],
  },
  {
    id: "IA-05",
    input: "Capacidad de transporte insuficiente",
    expected: "Identificar la restricción",
    question: null,
    scenario: {
      ...calm,
      logistics: { ...calm.logistics, transportTPerDay: 1000 },
    },
    forecasts: all(dry),
    target: "transport_deficit",
    checks: [],
  },
  {
    id: "IA-06",
    input: "Capacidad de recepción limitada",
    expected: "Reconocer el conflicto operativo",
    question: null,
    scenario: {
      ...calm,
      logistics: { ...calm.logistics, millReceptionTPerDay: 1000 },
    },
    forecasts: all(dry),
    target: "reception_deficit",
    checks: [],
  },
  {
    id: "IA-07",
    input: "Datos meteorológicos incompletos",
    expected: "Reconocer incertidumbre",
    question: null,
    scenario: calm,
    forecasts: { ...all(null), [NORTE]: incomplete },
    target: "weather_unknown",
    checks: [
      {
        type: "uncertainty_mentions",
        pattern: /pron[oó]stico|clim|lluvia|meteorol|precipitaci/i,
      },
    ],
  },
];
