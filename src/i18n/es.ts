export const es = {
  app: {
    title: "Planificador inteligente de cosecha de caña de azúcar",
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
      description: "Registro y administración de parcelas de caña de azúcar.",
    },
    weather: {
      name: "Clima",
      description: "Pronóstico por coordenadas con Open-Meteo.",
    },
    priorities: {
      name: "Prioridades",
      description: "Motor determinista de elegibilidad y puntuación.",
    },
    resources: {
      name: "Recursos",
      description: "Cosechadoras, transporte y recepción del ingenio.",
    },
    planning: {
      name: "Planificación",
      description: "Asignación por jornadas y control de capacidades.",
    },
    assistant: {
      name: "Asistente IA",
      description: "Análisis de conflictos y comparación de escenarios.",
    },
  },
};

/** El español define la forma del diccionario; los demás idiomas deben cumplirla. */
export type Dictionary = typeof es;
