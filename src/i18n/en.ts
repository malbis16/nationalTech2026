import type { Dictionary } from "./es";

export const en: Dictionary = {
  app: {
    title: "Smart sugarcane harvest planner",
    tagline: "From farm data to AI-assisted decisions.",
    disclaimer:
      "Decision-support tool. The final decision always belongs to the grower.",
  },
  language: { label: "Language" },
  home: {
    modulesTitle: "Modules",
    statusPending: "Pending",
  },
  modules: {
    plots: {
      name: "Plots",
      description: "Register and manage sugarcane plots.",
    },
    weather: {
      name: "Weather",
      description: "Forecast by coordinates from Open-Meteo.",
    },
    priorities: {
      name: "Priorities",
      description: "Deterministic eligibility and scoring engine.",
    },
    resources: {
      name: "Resources",
      description: "Harvesters, transport and mill reception.",
    },
    planning: {
      name: "Planning",
      description: "Allocation by workday and capacity checks.",
    },
    assistant: {
      name: "AI assistant",
      description: "Conflict analysis and scenario comparison.",
    },
  },
};
