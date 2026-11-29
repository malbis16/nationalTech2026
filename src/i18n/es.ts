export const es = {
  app: {
    title: "Planificador inteligente de cosecha de soya",
    tagline: "De la información agrícola a las decisiones asistidas por IA.",
    disclaimer:
      "Herramienta de apoyo. La decisión final corresponde siempre al productor.",
  },
  language: { label: "Idioma" },
  home: {
    modulesTitle: "Módulos",
    statusPending: "Pendiente",
  },
  modules: {
    plots: {
      name: "Parcelas",
      description: "Registro y administración de parcelas de soya.",
    },
    weather: {
      name: "Clima",
      description: "Pronóstico por coordenadas con Open-Meteo.",
    },
    priorities: {
      name: "Prioridades",
      description: "Motor determinista de elegibilidad y puntuación.",
    },
    machinery: {
      name: "Maquinaria",
      description: "Registro y disponibilidad de cosechadoras.",
    },
    planning: {
      name: "Planificación",
      description: "Asignación de maquinaria por jornadas.",
    },
    assistant: {
      name: "Asistente IA",
      description: "Análisis de conflictos y comparación de escenarios.",
    },
  },
};

/** El español define la forma del diccionario; los demás idiomas deben cumplirla. */
export type Dictionary = typeof es;
