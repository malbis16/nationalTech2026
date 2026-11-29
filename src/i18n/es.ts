export const es = {
  app: {
    title: "Planificador inteligente de cosecha de caña de azúcar",
    tagline: "De la información agrícola a las decisiones asistidas por IA.",
    disclaimer:
      "Herramienta de apoyo. La decisión final corresponde siempre al productor.",
  },
  language: { label: "Idioma" },
  nav: { label: "Secciones", home: "Inicio", skip: "Ir al contenido" },
  theme: {
    light: "Cambiar a modo claro",
    dark: "Cambiar a modo oscuro",
  },
  common: {
    loading: "Cargando…",
    save: "Guardar",
    cancel: "Cancelar",
    edit: "Editar",
    remove: "Eliminar",
    confirm: "Sí, continuar",
    unknown: "Sin dato",
    optional: "opcional",
  },
  origin: { user: "Ingresado por el usuario", simulated: "Simulado" },
  storage: {
    loadFailed:
      "Los datos guardados no se pudieron leer. Si guardas cambios, antes se hará una copia de respaldo en este navegador.",
    saveFailed:
      "No se pudo guardar en este navegador. Los cambios se perderán al cerrar la página.",
  },
  demo: {
    load: "Cargar escenario de demostración",
    replaceWarning:
      "Se reemplazarán todas las parcelas y recursos actuales por datos simulados.",
    loaded: "Escenario de demostración cargado. Sus datos son simulados.",
  },
  home: {
    modulesTitle: "Módulos",
    statusPending: "Pendiente",
    statusAvailable: "Disponible",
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
  plots: {
    add: "Agregar parcela",
    addTitle: "Nueva parcela",
    editTitle: "Editar parcela",
    empty:
      "Todavía no hay parcelas. Agrega la primera o carga el escenario de demostración.",
    removeQuestion: "¿Eliminar esta parcela? No se puede deshacer.",
    saved: "Parcela guardada.",
    removed: "Parcela eliminada.",
    summaryLabel: "Superficie por estado",
    conditionTitle: "Condición de la caña",
    conditionHint:
      "Datos declarados por el productor o técnico. Déjalos vacíos si no se conocen.",
    status: {
      follow_up: "En seguimiento",
      enabled: "Habilitada",
      harvested: "Cosechada",
    },
    fields: {
      name: "Nombre de la parcela",
      areaHa: "Superficie (ha)",
      latitude: "Latitud",
      longitude: "Longitud",
      status: "Estado",
      enabledSince: "Habilitada desde",
      estimatedYieldTPerHa: "Rendimiento estimado (t/ha)",
      caneAgeMonths: "Edad de la caña (meses)",
      brixDegrees: "°Brix medido",
    },
    hints: {
      name: "Usa un nombre de campo, no el de una persona.",
      areaHa: "Punto o coma solo para decimales.",
      coordinates: "En grados decimales. En Bolivia ambas son negativas.",
      status:
        "Solo el productor o técnico habilita una parcela. La edad y el °Brix no la habilitan por sí solos.",
      estimatedYieldTPerHa:
        "Permite comparar la cosecha con el transporte y la recepción.",
    },
    list: {
      coordinates: "Coordenadas",
      yield: "Rendimiento",
      age: "Edad",
      months: "meses",
      brix: "°Brix",
    },
  },
  weather: {
    refresh: "Actualizar pronóstico",
    updating: "Actualizando…",
    empty: "No hay parcelas por cosechar. Agrégalas en",
    intro:
      "Pronóstico diario estimado por ubicación. Puede diferir de lo que ocurra en campo.",
    alertRule:
      "Se marca alerta cuando se prevén al menos {mm} mm con probabilidad de {pct} % o más; es un supuesto del proyecto.",
    simulatedPlot: "Ubicación simulada",
    stale:
      "Este pronóstico tiene más de 6 horas. Actualízalo antes de decidir.",
    showingSaved: "Se muestra el último pronóstico guardado.",
    noData: "No hay un pronóstico guardado para esta ubicación.",
    noUpcomingDays:
      "El pronóstico guardado ya no incluye días futuros. Actualízalo.",
    tableCaption: "Pronóstico diario",
    source: "Fuente",
    fetchedAt: "Consultado",
    columns: {
      day: "Día",
      rain: "Lluvia (mm)",
      probability: "Prob. (%)",
      temperature: "Máx. (°C)",
      wind: "Viento (km/h)",
    },
    rain: { alert: "Alerta de lluvia", unknown: "Datos incompletos" },
    errors: {
      network: "No se pudo conectar con Open-Meteo.",
      service: "Open-Meteo no pudo responder en este momento.",
      format: "Open-Meteo envió datos que no se pudieron interpretar.",
    },
  },
  resources: {
    machinesTitle: "Cosechadoras",
    add: "Agregar cosechadora",
    addTitle: "Nueva cosechadora",
    editTitle: "Editar cosechadora",
    empty: "Todavía no hay cosechadoras registradas.",
    removeQuestion: "¿Eliminar esta cosechadora? No se puede deshacer.",
    saved: "Cosechadora guardada.",
    removed: "Cosechadora eliminada.",
    logisticsSaved: "Transporte y recepción guardados.",
    logisticsTitle: "Transporte y recepción del ingenio",
    missingLogistics:
      "Hay capacidades sin declarar. El plan no podrá comprobar esas restricciones.",
    notDeclared: "No declarada",
    noCapacity: "Sin capacidad (0 t/día)",
    ownData: "Estos valores son propios, ya no son simulados.",
    changeStatus: "Cambiar disponibilidad",
    haPerDay: "ha/jornada",
    tPerDay: "t/día",
    status: {
      available: "Disponible",
      maintenance: "En mantenimiento",
      unavailable: "No disponible",
    },
    fields: {
      name: "Nombre de la cosechadora",
      capacityHaPerDay: "Capacidad (ha/jornada)",
      status: "Disponibilidad",
      transportTPerDay: "Transporte (t/día)",
      millReceptionTPerDay: "Recepción del ingenio (t/día)",
    },
    hints: {
      capacity: "Capacidad operativa declarada por jornada.",
      logistics: "Vacío: no declarada. 0: sin capacidad.",
    },
    capacity: {
      title: "Capacidad de cosecha",
      available: "Capacidad disponible",
      enabled: "Superficie habilitada",
      deficit: "Déficit para una jornada",
      note: "Cálculo teórico: no considera clima, transporte ni recepción. El déficit no equivale a una pérdida agrícola.",
    },
  },
  errors: {
    unknown: "Revisa este valor.",
    summary: "Revisa los campos marcados.",
    name_required: "Escribe un nombre.",
    name_too_long: "Usa 60 caracteres como máximo.",
    name_duplicate: "Ya existe otro registro con ese nombre.",
    area_invalid: "Escribe un número mayor que cero.",
    latitude_invalid: "Debe estar entre -90 y 90.",
    longitude_invalid: "Debe estar entre -180 y 180.",
    number_ambiguous:
      "Escribe el número sin separador de miles; por ejemplo, 1200.",
    capacity_invalid: "Escribe un número mayor que cero.",
    daily_tonnes_invalid: "Escribe 0 o un número mayor, o déjalo vacío.",
    status_invalid: "Elige un estado.",
    date_invalid: "Escribe una fecha válida.",
    date_in_future: "La fecha no puede ser futura.",
    yield_invalid: "Escribe un número mayor que cero o déjalo vacío.",
    age_invalid: "Escribe un número mayor que cero o déjalo vacío.",
    brix_invalid: "Escribe un número mayor que 0 y hasta 100, o déjalo vacío.",
  },
};

/** El español define la forma del diccionario; los demás idiomas deben cumplirla. */
export type Dictionary = typeof es;
