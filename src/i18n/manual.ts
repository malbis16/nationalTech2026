import { PLAN_DAYS } from "@/domain/planner";
import { PRIORITY } from "@/domain/priority";
import { RAIN_ALERT } from "@/domain/weather";
import { MAX_QUESTION } from "@/domain/assistant/request";
import type { Dictionary, Locale } from ".";

/**
 * Manual de usuario. Los nombres de botones y campos, y los valores de las reglas, se toman de la
 * aplicación para que el manual no se desactualice cuando cambien.
 */
export const MANUAL_MODULES = [
  "plots",
  "weather",
  "resources",
  "priorities",
  "planning",
  "assistant",
  "comparison",
] as const;

export type ManualModule = (typeof MANUAL_MODULES)[number];

interface ManualSection {
  purpose: string;
  steps: string[];
  tips: string[];
}

export interface Manual {
  title: string;
  lead: string;
  print: string;
  contents: string;
  steps: string;
  tips: string;
  open: string;
  start: { title: string; intro: string; steps: [string, string][] };
  modulesTitle: string;
  modules: Record<ManualModule, ManualSection>;
  fields: { title: string; headers: [string, string, string]; rows: [string, string, string][] };
  example: { title: string; text: string };
  signals: {
    title: string;
    intro: string;
    enabled: string;
    followUp: string;
    harvested: string;
    alert: string;
    simulated: string;
    ai: string;
    meter: string;
  };
  problems: { title: string; items: [string, string][] };
  data: { title: string; items: string[] };
  glossary: { title: string; items: [string, string][] };
}

const { weights, rainWindowDays, rainCapMm, waitCapDays } = PRIORITY;

const MANUALS: Record<Locale, (t: Dictionary) => Manual> = {
  es: (t) => ({
    title: "Manual de usuario",
    lead: "Cómo pasar de tus datos de campo a una decisión de cosecha, paso a paso.",
    print: "Imprimir o guardar en PDF",
    contents: "Contenido",
    steps: "Pasos",
    tips: "Ten en cuenta",
    open: "Abrir {name}",
    start: {
      title: "Primeros pasos",
      intro: `Para conocer la plataforma sin cargar datos propios, pulsa «${t.demo.load}» en ${t.modules.plots.name}. Reemplaza lo que tengas registrado por datos simulados.`,
      steps: [
        ["Registra", "Parcelas, cosechadoras, transporte y recepción del ingenio."],
        ["Revisa el clima", "El pronóstico se consulta solo, según las coordenadas."],
        ["Mira las prioridades", "Qué parcela conviene cosechar primero y por qué."],
        ["Revisa el plan", `Cómo se reparten los próximos ${PLAN_DAYS} días y qué lo limita.`],
        ["Decide", "Consulta a la IA si lo necesitas y registra tu decisión."],
      ],
    },
    modulesTitle: "Uso de cada sección",
    modules: {
      plots: {
        purpose: "Registra las parcelas de caña y define cuáles están listas para cosechar.",
        steps: [
          `Pulsa «${t.plots.add}» y completa nombre, superficie, latitud y longitud.`,
          `Elige el estado. «${t.plots.status.enabled}» significa que el productor o técnico autorizó su cosecha.`,
          `Si está habilitada, indica «${t.plots.fields.enabledSince}»: de esa fecha salen los días de espera.`,
          `Agrega rendimiento, edad y °Brix si los conoces, y pulsa «${t.common.save}».`,
          `Para corregir usa «${t.common.edit}»; para quitar, «${t.common.remove}». Eliminar pide confirmación y no se puede deshacer.`,
          `Cuando termines de cosecharla, cambia su estado a «${t.plots.status.harvested}».`,
        ],
        tips: [
          "La edad y el °Brix son informativos: no habilitan la parcela ni suman puntos.",
          "Para obtener las coordenadas, mantén presionado el punto en la aplicación de mapas de tu teléfono.",
          "En el mapa, toca una parcela para acercarte. El cuadro muestra su superficie a escala, no el lindero.",
        ],
      },
      weather: {
        purpose: "Muestra la lluvia, la temperatura y el viento previstos en cada parcela por cosechar.",
        steps: [
          "Abre la sección: el pronóstico se consulta si el guardado tiene más de una hora.",
          "Revisa la lluvia y su probabilidad para cada día.",
          `Pulsa «${t.weather.refresh}» para pedir datos nuevos.`,
        ],
        tips: [
          `La alerta aparece con ${RAIN_ALERT.precipitationMm} mm o más y ${RAIN_ALERT.probabilityPct} % de probabilidad o más. Es un supuesto del proyecto.`,
          "Si el pronóstico tiene más de 6 horas, se avisa para que lo actualices antes de decidir.",
          "Sin conexión se muestra el último pronóstico guardado.",
        ],
      },
      resources: {
        purpose: "Registra con qué cuentas: cosechadoras, transporte y recepción del ingenio.",
        steps: [
          `Pulsa «${t.resources.add}» e indica nombre, capacidad en hectáreas por jornada y disponibilidad.`,
          `Si una máquina se detiene, usa «${t.resources.changeStatus}»: las prioridades y el plan se recalculan.`,
          `En «${t.resources.logisticsTitle}» pulsa «${t.common.edit}» e indica las toneladas por día.`,
        ],
        tips: [
          "Vacío y cero son distintos: vacío es «no declarada» y no se comprueba; 0 es «sin capacidad» y bloquea.",
          "El déficit compara la superficie habilitada con lo que cabe en una sola jornada. No es una pérdida agrícola.",
        ],
      },
      priorities: {
        purpose: "Responde qué parcela cosechar primero y muestra de dónde sale cada punto.",
        steps: [
          "Mira el mapa: cada parcela habilitada lleva su puesto y su puntaje.",
          "Toca una parcela en el mapa o en la lista para acercarte y ver su explicación.",
          "Lee las tres tarjetas: lluvia, espera y tamaño. Cada una dice cuánto suma.",
          `Abre «${t.priorities.breakdown}» para comparar los puntos de todas.`,
          `Pulsa «${t.map.showAll}» para volver a la vista completa.`,
        ],
        tips: [
          `Solo compiten las parcelas en estado «${t.plots.status.enabled}».`,
          "Un dato que falta suma 0 puntos y se avisa; nunca se inventa.",
          "Los pesos son supuestos del proyecto, sin validación agronómica. El puntaje ayuda a ordenar; no reemplaza tu criterio.",
        ],
      },
      planning: {
        purpose: `Reparte las cosechadoras entre las parcelas durante ${PLAN_DAYS} días, en orden de prioridad.`,
        steps: [
          "Mira el resumen: jornadas, superficie programada y superficie pendiente.",
          `Lee «${t.planning.conflictsTitle}»: indica qué limita el plan y qué dato falta.`,
          `Revisa cada jornada: qué máquina trabaja, dónde y cuánto se usa de cada capacidad.`,
          "Si algo no es real, corrígelo en Parcelas o Recursos. El plan se recalcula al instante.",
        ],
        tips: [
          "La lluvia se advierte, pero no bloquea el plan: tú decides si se trabaja ese día.",
          "Supone jornadas completas, sin tiempo de traslado entre parcelas.",
        ],
      },
      assistant: {
        purpose: "Una IA explica el plan y propone otros escenarios. Las reglas los comprueban y recalculan.",
        steps: [
          "Elige una pregunta sugerida o escribe la tuya, si quieres.",
          `Pulsa «${t.assistant.analyze}». Puede tardar hasta un minuto.`,
          "Lee la explicación, los conflictos y lo que no se sabe.",
          "Compara cada alternativa con el plan base. Nada se aplica por sí solo.",
        ],
        tips: [
          `La pregunta admite hasta ${MAX_QUESTION} caracteres. No escribas nombres de personas ni datos privados.`,
          "La redacción puede tener errores. Si difiere de un dato calculado, vale el calculado.",
          "Si la IA no está disponible, las prioridades y el plan siguen funcionando.",
        ],
      },
      comparison: {
        purpose: "Muestra lado a lado qué obtienes sin IA y con IA, y guarda tu decisión.",
        steps: [
          `Pulsa «${t.comparison.compare}».`,
          "Compara los dos modos por aspecto y caso por caso.",
          `En «${t.comparison.decision.title}» elige el plan base o una alternativa y escribe el motivo si quieres.`,
          `Pulsa «${t.comparison.decision.register}». Queda en el historial de este navegador.`,
        ],
        tips: [
          "Registrar una decisión no cambia tus parcelas, tus recursos ni el plan calculado.",
          "No se pueden elegir alternativas que suponen recursos que no registraste.",
          "Comparar consume una consulta de IA. Sin cuota, verás solo el modo sin IA.",
        ],
      },
    },
    fields: {
      title: "Datos de una parcela",
      headers: ["Campo", "¿Obligatorio?", "Para qué sirve"],
      rows: [
        [t.plots.fields.name, "Sí", "Identificarla. Usa un nombre de campo, no el de una persona."],
        [t.plots.fields.areaHa, "Sí", "Puntaje por tamaño y reparto de jornadas."],
        [`${t.plots.fields.latitude} / ${t.plots.fields.longitude}`, "Sí", "Pronóstico y mapa. En Bolivia ambas son negativas."],
        [t.plots.fields.status, "Sí", "Decide si compite por prioridad."],
        [t.plots.fields.enabledSince, "No", "Puntaje por espera. Sin fecha, ese factor suma 0."],
        [t.plots.fields.estimatedYieldTPerHa, "No", "Comprobar transporte y recepción."],
        [`${t.plots.fields.caneAgeMonths} / ${t.plots.fields.brixDegrees}`, "No", "Solo informativos."],
      ],
    },
    example: {
      title: "Ejemplo del puntaje",
      text: `Se esperan 20 mm en ${rainWindowDays} días: 20 de ${rainCapMm} mm × ${weights.rain} = 33,3 puntos. Lleva 5 días habilitada: 5 de ${waitCapDays} × ${weights.wait} = 17,5. Cabe entera en una jornada: ${weights.fit}. Total: 65,8 de 100.`,
    },
    signals: {
      title: "Qué significa cada señal",
      intro: "Cada señal combina color, ícono y texto, y significa lo mismo en toda la plataforma.",
      enabled: "Autorizada por el productor o técnico. Compite por prioridad.",
      followUp: "Todavía no autorizada. No compite.",
      harvested: "Ya cosechada. No compite ni aparece en el clima.",
      alert: "Riesgo o límite que debes revisar. El dorado solo se usa para advertir.",
      simulated: "Dato de demostración, no real. Siempre con borde discontinuo.",
      ai: "Texto escrito por la IA. Compruébalo antes de usarlo.",
      meter: "Puntos obtenidos (lleno) y puntos que faltaron (rayado).",
    },
    problems: {
      title: "Problemas frecuentes",
      items: [
        ["No aparece ninguna prioridad.", `Necesitas al menos una parcela en estado «${t.plots.status.enabled}».`],
        ["Un factor dice «Sin dato».", "Falta la fecha de habilitación o el pronóstico. Complétalo o actualiza el clima."],
        ["El plan no programa ninguna jornada.", "Revisa que haya cosechadoras disponibles y que transporte y recepción no estén en 0."],
        ["El clima no carga.", "Revisa tu conexión y vuelve a intentar en un minuto. Se conserva el último pronóstico."],
        ["El mapa muestra un croquis.", "No se pudo cargar la imagen satelital. Las ubicaciones son las mismas."],
        ["La IA dice que se agotó la cuota.", "El plan gratuito tiene un límite diario. Vuelve más tarde; lo demás sigue funcionando."],
        ["No acepta un número.", "Escribe los miles sin separador, por ejemplo 1200. Punto o coma solo para decimales."],
        ["No encuentro mis datos.", "Se guardan en el navegador donde los registraste. No pasan a otro teléfono o computadora."],
        ["¿Cómo cambio el idioma o el modo oscuro?", "Al final del menú lateral. En el teléfono, dentro del botón de menú."],
      ],
    },
    data: {
      title: "Tus datos y la decisión",
      items: [
        "Parcelas, recursos y decisiones se guardan solo en este navegador. Si borras sus datos, se pierden.",
        "Para el clima se envían a Open-Meteo las coordenadas con dos decimales.",
        "El mapa pide a EOX las imágenes de la zona que miras.",
        `La IA recibe el plan sin nombres ni ubicaciones, solo cuando pulsas «${t.assistant.analyze}» o «${t.comparison.compare}».`,
        "En el plan gratuito de Gemini, Google usa lo enviado para mejorar sus productos y puede leerlo una persona.",
        t.app.disclaimer,
      ],
    },
    glossary: {
      title: "Glosario",
      items: [
        ["Jornada", "Un día de trabajo de las cosechadoras."],
        ["ha/jornada", "Hectáreas que una cosechadora corta en un día."],
        ["t/ha", "Toneladas de caña por hectárea."],
        ["°Brix", "Medida de los sólidos disueltos en el jugo, sobre todo azúcar."],
        ["mm esperados", "Lluvia prevista multiplicada por su probabilidad."],
        ["Plan base", "El plan calculado con tus datos registrados, sin IA."],
        ["Hipotético", "Alternativa que supone recursos distintos de los registrados."],
      ],
    },
  }),
  en: (t) => ({
    title: "User manual",
    lead: "How to go from your field data to a harvest decision, step by step.",
    print: "Print or save as PDF",
    contents: "Contents",
    steps: "Steps",
    tips: "Keep in mind",
    open: "Open {name}",
    start: {
      title: "Getting started",
      intro: `To explore the platform without entering your own data, select “${t.demo.load}” in ${t.modules.plots.name}. It replaces anything you have registered with simulated data.`,
      steps: [
        ["Register", "Plots, harvesters, transport and mill reception."],
        ["Check the weather", "The forecast is fetched automatically from the coordinates."],
        ["See the priorities", "Which plot to harvest first, and why."],
        ["Review the plan", `How the next ${PLAN_DAYS} days are allocated and what limits them.`],
        ["Decide", "Ask the AI if you need to, and record your decision."],
      ],
    },
    modulesTitle: "Using each section",
    modules: {
      plots: {
        purpose: "Register your cane plots and define which ones are ready to harvest.",
        steps: [
          `Select “${t.plots.add}” and fill in name, area, latitude and longitude.`,
          `Choose the status. “${t.plots.status.enabled}” means the grower or technician authorized its harvest.`,
          `If it is cleared, enter “${t.plots.fields.enabledSince}”: waiting days are counted from that date.`,
          `Add yield, age and °Brix if you know them, then select “${t.common.save}”.`,
          `Use “${t.common.edit}” to correct a plot and “${t.common.remove}” to delete it. Deleting asks for confirmation and cannot be undone.`,
          `Once harvested, change its status to “${t.plots.status.harvested}”.`,
        ],
        tips: [
          "Age and °Brix are informative: they neither clear a plot nor add points.",
          "To get the coordinates, press and hold the spot in your phone's maps app.",
          "On the map, select a plot to zoom in. The square shows its area to scale, not its boundary.",
        ],
      },
      weather: {
        purpose: "Shows the rain, temperature and wind expected at each plot still to be harvested.",
        steps: [
          "Open the section: the forecast is fetched if the saved one is over an hour old.",
          "Check the rain and its probability for each day.",
          `Select “${t.weather.refresh}” to request new data.`,
        ],
        tips: [
          `An alert appears at ${RAIN_ALERT.precipitationMm} mm or more with a probability of ${RAIN_ALERT.probabilityPct}% or more. This is a project assumption.`,
          "If the forecast is over 6 hours old, you are told to update it before deciding.",
          "Offline, the last saved forecast is shown.",
        ],
      },
      resources: {
        purpose: "Register what you have: harvesters, transport and mill reception.",
        steps: [
          `Select “${t.resources.add}” and enter name, capacity in hectares per workday and availability.`,
          `If a machine stops, use “${t.resources.changeStatus}”: priorities and plan are recalculated.`,
          `Under “${t.resources.logisticsTitle}”, select “${t.common.edit}” and enter the tonnes per day.`,
        ],
        tips: [
          "Empty and zero differ: empty means “not declared” and is not checked; 0 means “no capacity” and blocks.",
          "The deficit compares the cleared area with what fits in a single workday. It is not a crop loss.",
        ],
      },
      priorities: {
        purpose: "Answers which plot to harvest first and shows where every point comes from.",
        steps: [
          "Look at the map: each cleared plot carries its position and score.",
          "Select a plot on the map or in the list to zoom in and see its explanation.",
          "Read the three cards: rain, waiting and size. Each one states how much it adds.",
          `Open “${t.priorities.breakdown}” to compare the points of all plots.`,
          `Select “${t.map.showAll}” to return to the full view.`,
        ],
        tips: [
          `Only plots with the status “${t.plots.status.enabled}” compete.`,
          "A missing value adds 0 points and is flagged; it is never made up.",
          "The weights are project assumptions without agronomic validation. The score helps you rank; it does not replace your judgment.",
        ],
      },
      planning: {
        purpose: `Allocates harvesters to plots over ${PLAN_DAYS} days, in order of priority.`,
        steps: [
          "Look at the summary: workdays, planned area and pending area.",
          `Read “${t.planning.conflictsTitle}”: it tells you what limits the plan and which data is missing.`,
          "Review each workday: which machine works, where, and how much of each capacity is used.",
          "If something is not right, correct it in Plots or Resources. The plan is recalculated instantly.",
        ],
        tips: [
          "Rain is flagged but does not block the plan: you decide whether to work that day.",
          "It assumes full workdays with no travel time between plots.",
        ],
      },
      assistant: {
        purpose: "An AI explains the plan and proposes other scenarios. The rules check and recalculate them.",
        steps: [
          "Choose a suggested question or write your own, if you like.",
          `Select “${t.assistant.analyze}”. It can take up to a minute.`,
          "Read the explanation, the conflicts and what is not known.",
          "Compare each alternative with the base plan. Nothing is applied on its own.",
        ],
        tips: [
          `The question can have up to ${MAX_QUESTION} characters. Do not include people's names or private data.`,
          "The wording may contain errors. If it differs from a calculated value, the calculated value stands.",
          "If the AI is unavailable, priorities and plan keep working.",
        ],
      },
      comparison: {
        purpose: "Shows side by side what you get without AI and with AI, and saves your decision.",
        steps: [
          `Select “${t.comparison.compare}”.`,
          "Compare both modes by aspect and case by case.",
          `Under “${t.comparison.decision.title}”, choose the base plan or an alternative and add a reason if you like.`,
          `Select “${t.comparison.decision.register}”. It is kept in this browser's history.`,
        ],
        tips: [
          "Recording a decision does not change your plots, your resources or the calculated plan.",
          "Alternatives that assume resources you did not register cannot be chosen.",
          "Comparing uses one AI request. Without quota, you will only see the mode without AI.",
        ],
      },
    },
    fields: {
      title: "Plot data",
      headers: ["Field", "Required?", "What it is for"],
      rows: [
        [t.plots.fields.name, "Yes", "To identify it. Use a field name, not a person's."],
        [t.plots.fields.areaHa, "Yes", "Size score and workday allocation."],
        [`${t.plots.fields.latitude} / ${t.plots.fields.longitude}`, "Yes", "Forecast and map. In Bolivia both are negative."],
        [t.plots.fields.status, "Yes", "Decides whether it competes for priority."],
        [t.plots.fields.enabledSince, "No", "Waiting score. Without a date, that factor adds 0."],
        [t.plots.fields.estimatedYieldTPerHa, "No", "To check transport and reception."],
        [`${t.plots.fields.caneAgeMonths} / ${t.plots.fields.brixDegrees}`, "No", "Informative only."],
      ],
    },
    example: {
      title: "Score example",
      text: `20 mm are expected in ${rainWindowDays} days: 20 of ${rainCapMm} mm × ${weights.rain} = 33.3 points. It has been cleared for 5 days: 5 of ${waitCapDays} × ${weights.wait} = 17.5. It fits entirely in one workday: ${weights.fit}. Total: 65.8 out of 100.`,
    },
    signals: {
      title: "What each signal means",
      intro: "Every signal combines color, icon and text, and means the same across the platform.",
      enabled: "Authorized by the grower or technician. Competes for priority.",
      followUp: "Not authorized yet. Does not compete.",
      harvested: "Already harvested. Does not compete or appear in the weather.",
      alert: "A risk or limit to review. Gold is only used for warnings.",
      simulated: "Demo data, not real. Always with a dashed border.",
      ai: "Text written by the AI. Check it before using it.",
      meter: "Points earned (filled) and points missed (striped).",
    },
    problems: {
      title: "Common problems",
      items: [
        ["No priorities appear.", `You need at least one plot with the status “${t.plots.status.enabled}”.`],
        ["A factor has no data.", "The clearance date or the forecast is missing. Fill it in or update the weather."],
        ["The plan has no workdays.", "Check that harvesters are available and that transport and reception are not 0."],
        ["The weather does not load.", "Check your connection and try again in a minute. The last forecast is kept."],
        ["The map shows a sketch.", "The satellite image could not be loaded. The locations are the same."],
        ["The AI says its quota ran out.", "The free tier has a daily limit. Come back later; everything else keeps working."],
        ["A number is not accepted.", "Write thousands without a separator, for example 1200. Use a point or comma only for decimals."],
        ["I cannot find my data.", "It is stored in the browser where you entered it. It does not move to another phone or computer."],
        ["How do I change the language or dark mode?", "At the bottom of the side menu. On a phone, inside the menu button."],
      ],
    },
    data: {
      title: "Your data and the decision",
      items: [
        "Plots, resources and decisions are stored only in this browser. If you clear its data, they are lost.",
        "For the weather, coordinates with two decimals are sent to Open-Meteo.",
        "The map requests images of the area you are viewing from EOX.",
        `The AI receives the plan without names or locations, only when you select “${t.assistant.analyze}” or “${t.comparison.compare}”.`,
        "On Gemini's free tier, Google uses what is sent to improve its products and a person may read it.",
        t.app.disclaimer,
      ],
    },
    glossary: {
      title: "Glossary",
      items: [
        ["Workday", "One day of work for the harvesters."],
        ["ha/workday", "Hectares a harvester cuts in one day."],
        ["t/ha", "Tonnes of cane per hectare."],
        ["°Brix", "A measure of dissolved solids in the juice, mostly sugar."],
        ["mm expected", "Forecast rain multiplied by its probability."],
        ["Base plan", "The plan calculated from your registered data, without AI."],
        ["Hypothetical", "An alternative that assumes resources other than those registered."],
      ],
    },
  }),
};

export const getManual = (locale: Locale, t: Dictionary): Manual =>
  MANUALS[locale](t);
