export const es = {
  app: {
    shortName: "Planificador de cosecha",
    crop: "Caña de azúcar",
    title: "Planificador inteligente de cosecha de caña de azúcar",
    tagline: "De la información agrícola a las decisiones asistidas por IA.",
    disclaimer:
      "Herramienta de apoyo. La decisión final corresponde siempre al productor.",
  },
  language: { label: "Idioma" },
  map: {
    title: "Mapa de parcelas",
    points: "puntos",
    zoomIn: "Acercar",
    zoomOut: "Alejar",
    showAll: "Ver todas las parcelas",
    offline: "Sin imagen satelital: se muestra un croquis.",
    satelliteNote:
      "Imagen satelital de 2024, no es el estado actual. El cuadro muestra la superficie a escala, no el lindero.",
    note: "Ubicación por coordenadas. El tamaño indica la superficie; la forma no es el lindero.",
  },
  nav: {
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    label: "Secciones",
    home: "Inicio",
    manual: "Manual de usuario",
    skip: "Ir al contenido",
    groups: {
      data: "Datos de campo",
      decide: "Decisión",
      analyze: "Análisis con IA",
    },
  },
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
    question: "¿Qué parcela cosecho primero?",
    welcome:
      "Registra tus parcelas y equipos. Verás un orden de cosecha que muestra el porqué de cada puesto, con el clima de los próximos días.",
    first: "Cosecha primero",
    seePriorities: "Ver todas las prioridades",
    week: "Tu semana",
    weekSummary:
      "{days} jornadas · {planned} ha programadas · {capacity} ha/jornada disponibles",
    weekNote:
      "Barras verdes: hectáreas programadas. Barras azules: mayor lluvia prevista entre las parcelas habilitadas.",
    alert: "Alerta",
    attention: "Requiere tu atención",
    seePlan: "Ver el plan y sus {count} avisos",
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
    comparison: {
      name: "Comparación",
      description: "Modos sin IA y con IA sobre los mismos datos.",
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
  priorities: {
    lead: "Toca una parcela para verla desde el satélite y entender su puesto.",
    plot: "Parcela",
    notCompeting: "No compite",
    whyTitle: "¿Por qué {name} va en el puesto {position}?",
    sum: "{rain} por lluvia + {wait} por espera + {fit} por tamaño = {score} puntos.",
    adds: "Suma al puntaje",
    ofArea: "de {value} ha en una jornada",
    oneDay: "1 día",
    why: {
      rain: "Lluvia prevista por su probabilidad. Cuanta más se acerca, más urge.",
      wait: "Cuanto más tiempo lleva habilitada, más urge.",
      fit: "Cuanto más cabe en una jornada, mejor puesto.",
    },
    methodTitle: "Cómo se calcula",
    intro:
      "Puntaje de 0 a 100 para las parcelas habilitadas: lluvia próxima ({rain} puntos; {days} días, tope de {mm} mm ponderados por probabilidad), tiempo de espera ({wait}; tope de {cap} días) y cuánto cabe en una jornada ({fit}). Pesos y topes son supuestos del proyecto.",
    outOf: "de 100 puntos",
    breakdown: "Desglose del puntaje",
    factor: "Factor",
    value: "Valor",
    points: "Puntos",
    factors: {
      rain: "Lluvia próxima",
      wait: "Tiempo de espera",
      fit: "Cabe en una jornada",
    },
    values: {
      rain: "{value} mm esperados",
      wait: "{value} días",
      fit: "{value} %",
    },
    missing: "Faltan datos y esos factores suman 0: {factors}.",
    blockedTitle: "No compiten",
    blockedHint:
      "Solo se priorizan parcelas habilitadas por el productor o técnico.",
  },
  planning: {
    intro:
      "Propuesta calculada con reglas, sin IA. Supone jornadas completas, sin tiempo de traslado entre parcelas, y que la caña se transporta y recibe el mismo día. La lluvia se advierte, no bloquea.",
    weatherLoading: "Consultando el pronóstico; los resultados pueden cambiar.",
    noEnabled: "No hay parcelas habilitadas para cosecha. Revísalas en",
    simulatedData: "Incluye datos simulados",
    summary: {
      days: "Jornadas",
      planned: "Superficie programada",
      pending: "Superficie pendiente",
    },
    conflictsTitle: "Conflictos y advertencias",
    daysTitle: "Jornadas propuestas",
    noDays: "Con los recursos registrados no se puede programar ninguna jornada.",
    day: "Jornada {number}",
    harvested: "Cosecha",
    transport: "Transporte",
    reception: "Recepción",
    tonnesUnknown: "toneladas sin dato",
    unverified:
      "Hay parcelas sin rendimiento: no se pudo comprobar por completo transporte ni recepción.",
    limitedBy: {
      transport: "Limita el transporte",
      reception: "Limita la recepción",
    },
    weather: { alert: "Alerta de lluvia", unknown: "Clima sin dato" },
    conflicts: {
      no_machines: "No hay cosechadoras disponibles.",
      machinery_deficit:
        "Maquinaria: hay {enabled} ha habilitadas y {available} ha de capacidad por jornada; faltan {deficit} ha para hacerlo en una sola.",
      transport_deficit:
        "Transporte: la primera jornada podría cortar {potential} t, pero se declararon {limit} t/día. Diferencia: {deficit} t.",
      reception_deficit:
        "Recepción del ingenio: la primera jornada podría cortar {potential} t, pero se declararon {limit} t/día. Diferencia: {deficit} t.",
      partial: "La cifra es parcial porque faltan rendimientos.",
      transport_not_declared:
        "Transporte no declarado: no se comprobó esa restricción.",
      reception_not_declared:
        "Recepción no declarada: no se comprobó esa restricción.",
      machine_out: "{machine} no se usa: está {status}.",
      yield_missing:
        "{plot} no tiene rendimiento declarado: sus toneladas no se comprobaron.",
      rain_alert: "{plot}: alerta de lluvia en días programados ({dates}).",
      weather_unknown: "{plot}: clima sin dato en días programados ({dates}).",
      pending_area: "{plot}: quedan {ha} ha sin programar en 7 jornadas.",
    },
  },
  assistant: {
    intro:
      "La IA explica el plan y propone alternativas. Las reglas comprueban sus afirmaciones principales y recalculan cada alternativa. Nada se aplica por sí solo: tú decides.",
    privacy:
      "Se envía a Gemini la información del plan sin los nombres registrados ni ubicaciones. En el plan gratuito de Gemini, Google usa lo enviado para mejorar sus productos y puede leerlo una persona. No escribas nombres de personas ni datos privados en la pregunta.",
    presets: [
      "¿Qué está limitando el plan?",
      "¿Por qué este orden de parcelas?",
      "¿Qué pasaría si hay menos transporte?",
      "¿Qué datos faltan para decidir mejor?",
    ],
    question: "Pregunta",
    questionHint: "{used} de {max} caracteres.",
    questionTooLong: "La pregunta es demasiado larga. Acórtala un poco.",
    analyze: "Analizar plan",
    analyzing: "Analizando…",
    loadingHint: "La IA puede tardar hasta un minuto.",
    cached: "Misma consulta de esta sesión: se muestra la respuesta anterior.",
    outdated:
      "Los datos o el idioma cambiaron después de este análisis. Vuelve a analizar antes de decidir.",
    outOfScope:
      "El asistente solo responde sobre la planificación de esta cosecha.",
    analysisTitle: "Análisis",
    generated: "Generado por IA",
    generatedHint:
      "Se comprobaron elegibilidad, equipos y capacidades. La redacción puede contener errores: ante una diferencia, vale el dato calculado.",
    unverifiedNumbers:
      "Estas cifras del texto no aparecen en los datos enviados: {numbers}. No las uses sin comprobarlas.",
    prioritiesTitle: "Prioridades explicadas",
    conflictsTitle: "Conflictos interpretados",
    interpretation: "Interpretación de la IA",
    alternativesTitle: "Alternativas",
    alternativesHint:
      "La IA propone el cambio; las reglas calculan el resultado.",
    noAlternatives: "No hay alternativas válidas para mostrar.",
    dropped:
      "Propuestas de la IA descartadas por no cumplir las reglas: {count}.",
    hypothetical: "Hipotético",
    calculated: "Calculado con reglas",
    metric: "Indicador",
    basePlan: "Plan base",
    alternative: "Alternativa",
    sameMetrics: "Estos indicadores no cambian frente al plan base.",
    showPlan: "Ver jornadas de esta alternativa",
    uncertaintiesTitle: "Qué no se sabe",
    meta: "Modelo {model} · {seconds} s · {tokens} tokens · intentos: {attempts}",
    metrics: {
      workdays: "Jornadas",
      lastDate: "Última jornada",
      plannedHa: "Programada",
      pendingHa: "Pendiente",
      rainAlertDays: "Parcela-día con alerta de lluvia",
    },
    changes: {
      plot_order: "Orden: {plots}",
      skip_dates: "Sin trabajo: {dates}",
      machine_unavailable: "Sin usar: {machine}",
      transport_t_per_day: "Transporte supuesto: {tonnes} t/día",
      reception_t_per_day: "Recepción supuesta: {tonnes} t/día",
    },
    fallback: "El plan calculado con reglas sigue disponible en",
    errors: {
      not_configured: "La clave de IA no está configurada en el servidor.",
      invalid_request:
        "La consulta no se pudo procesar. Revisa los datos registrados.",
      too_many_requests: "Demasiadas consultas seguidas. Espera un minuto.",
      quota: "Se agotó la cuota de la IA por ahora.",
      unavailable: "La IA no está disponible en este momento.",
      timeout: "La IA tardó demasiado en responder.",
      network: "No se pudo conectar con el asistente.",
      rejected:
        "La respuesta de la IA contradecía las reglas o estaba incompleta y se rechazó, por lo que no se muestra.",
    },
  },
  comparison: {
    intro:
      "Los dos modos usan exactamente los mismos datos y el mismo plan base. Se muestra qué agrega la IA y qué cuesta, también cuando no agrega nada.",
    compare: "Comparar modos",
    modeA: "Modo A: sin IA",
    modeB: "Modo B: con IA",
    modeBGenerated: "Modo B: generado por IA",
    onlyA: "Se muestra solo el modo A.",
    notAnalyzed: "Sin ejecutar",
    nothingShown: "No muestra nada",
    nothingAdded: "No agregó nada",
    absent: "No se presentan en estos datos: {cases}.",
    aspect: "Aspecto",
    summaryTitle: "Resultado de esta ejecución",
    casesTitle: "Caso por caso",
    rows: {
      plan: "Plan base",
      conflicts: "Tipos de conflicto",
      alternatives: "Alternativas",
      time: "Tiempo",
      cost: "Consumo",
      network: "Conexión",
      repeat: "Si se repite",
      risk: "Riesgo",
    },
    values: {
      plan: "{days} jornadas; {planned} ha programadas; {pending} ha pendientes",
      samePlan: "El mismo plan base",
      detected: "{count} detectados",
      explained: "Interpreta {count} de {total}; los detectan las reglas",
      none: "No propone",
      alternatives: "{count} recalculadas por reglas; {dropped} descartadas",
      underMs: "Menos de 1 ms en este navegador",
      noTokens: "Sin tokens",
      tokens: "{tokens} tokens; intentos: {attempts}",
      forecastOnly: "Solo para actualizar el pronóstico",
      needsAi: "Necesaria, con cuota disponible",
      identical: "Mismo resultado",
      mayVary: "El texto y las alternativas pueden variar",
      ruleRisk: "Textos predefinidos; pesos supuestos",
      aiRisk: "La redacción puede contener errores",
    },
    cases: {
      priority: "Parcela con prioridad alta",
      machinery: "Maquinaria insuficiente",
      transport: "Falta de transporte",
      reception: "Recepción limitada",
      rain: "Pronóstico de lluvia",
      availability: "Cambio de disponibilidad",
      missing_data: "Datos incompletos",
    },
    decision: {
      title: "Decisión del productor",
      hint: "Queda registrada en este navegador. No cambia parcelas, recursos ni el plan calculado.",
      keepBase: "Mantener el plan base",
      hypothetical:
        "No se puede elegir: supone recursos distintos de los registrados. Si son reales, actualízalos en Recursos.",
      reason: "Motivo",
      reasonHint: "No escribas nombres de personas ni datos privados.",
      register: "Registrar decisión",
      saved: "Decisión registrada.",
      history: "Decisiones registradas",
      withAi: "con análisis de IA a la vista",
      withoutAi: "sin análisis de IA",
      metrics:
        "{days} jornadas; {planned} ha programadas; {pending} ha pendientes.",
      clear: "Borrar registro",
      clearQuestion: "¿Borrar todas las decisiones? No se puede deshacer.",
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
