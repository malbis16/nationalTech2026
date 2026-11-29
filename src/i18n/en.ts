import type { Dictionary } from "./es";

export const en: Dictionary = {
  app: {
    title: "Smart soybean harvest planner",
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
      description: "Register and manage soybean plots.",
    },
    weather: {
      name: "Weather",
      description: "Forecast by coordinates from Open-Meteo.",
    },
    priorities: {
      name: "Priorities",
      description: "Deterministic eligibility and scoring engine.",
    },
    machinery: {
      name: "Machinery",
      description: "Harvester records and availability.",
    },
    planning: {
      name: "Planning",
      description: "Machinery allocation by workday.",
    },
    assistant: {
      name: "AI assistant",
      description: "Conflict analysis and scenario comparison.",
    },
  },
};
