import type { Dictionary } from "./es";

export const en: Dictionary = {
  app: {
    title: "Smart sugarcane harvest planner",
    tagline: "From farm data to AI-assisted decisions.",
    disclaimer:
      "Decision-support tool. The final decision always belongs to the grower.",
  },
  language: { label: "Language" },
  nav: { label: "Sections", home: "Home", skip: "Skip to content" },
  theme: { light: "Switch to light mode", dark: "Switch to dark mode" },
  common: {
    loading: "Loading…",
    save: "Save",
    cancel: "Cancel",
    edit: "Edit",
    remove: "Delete",
    confirm: "Yes, continue",
    unknown: "No data",
    optional: "optional",
  },
  origin: { user: "Entered by the user", simulated: "Simulated" },
  storage: {
    loadFailed:
      "Saved data could not be read. If you save changes, a backup copy will first be kept in this browser.",
    saveFailed:
      "Changes could not be saved in this browser. They will be lost when you close the page.",
  },
  demo: {
    load: "Load demo scenario",
    replaceWarning:
      "All current plots and resources will be replaced with simulated data.",
    loaded: "Demo scenario loaded. Its data is simulated.",
  },
  home: {
    modulesTitle: "Modules",
    statusPending: "Pending",
    statusAvailable: "Available",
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
  plots: {
    add: "Add plot",
    addTitle: "New plot",
    editTitle: "Edit plot",
    empty: "There are no plots yet. Add the first one or load the demo scenario.",
    removeQuestion: "Delete this plot? This cannot be undone.",
    saved: "Plot saved.",
    removed: "Plot deleted.",
    summaryLabel: "Area by status",
    conditionTitle: "Cane condition",
    conditionHint:
      "Declared by the grower or technician. Leave blank if unknown.",
    status: {
      follow_up: "Under follow-up",
      enabled: "Cleared for harvest",
      harvested: "Harvested",
    },
    fields: {
      name: "Plot name",
      areaHa: "Area (ha)",
      latitude: "Latitude",
      longitude: "Longitude",
      status: "Status",
      enabledSince: "Cleared since",
      estimatedYieldTPerHa: "Estimated yield (t/ha)",
      caneAgeMonths: "Cane age (months)",
      brixDegrees: "Measured °Brix",
    },
    hints: {
      name: "Use a field name, not a person's name.",
      areaHa: "Use a point or comma only for decimals.",
      coordinates: "In decimal degrees. In Bolivia both are negative.",
      status:
        "Only the grower or technician clears a plot for harvest. Age and °Brix alone do not.",
      estimatedYieldTPerHa:
        "Lets the plan be compared with transport and mill reception.",
    },
    list: {
      coordinates: "Coordinates",
      yield: "Yield",
      age: "Age",
      months: "months",
      brix: "°Brix",
    },
  },
  weather: {
    refresh: "Refresh forecast",
    updating: "Updating…",
    empty: "There are no plots left to harvest. Add them in",
    intro:
      "Estimated daily forecast by location. Field conditions may differ.",
    alertRule:
      "An alert is shown when at least {mm} mm are expected with a probability of {pct}% or more; this is a project assumption.",
    simulatedPlot: "Simulated location",
    stale: "This forecast is over 6 hours old. Refresh it before deciding.",
    showingSaved: "Showing the last saved forecast.",
    noData: "There is no saved forecast for this location.",
    noUpcomingDays:
      "The saved forecast no longer includes upcoming days. Refresh it.",
    tableCaption: "Daily forecast",
    source: "Source",
    fetchedAt: "Retrieved",
    columns: {
      day: "Day",
      rain: "Rain (mm)",
      probability: "Prob. (%)",
      temperature: "Max. (°C)",
      wind: "Wind (km/h)",
    },
    rain: { alert: "Rain alert", unknown: "Incomplete data" },
    errors: {
      network: "Could not connect to Open-Meteo.",
      service: "Open-Meteo could not respond right now.",
      format: "Open-Meteo sent data that could not be read.",
    },
  },
  resources: {
    machinesTitle: "Harvesters",
    add: "Add harvester",
    addTitle: "New harvester",
    editTitle: "Edit harvester",
    empty: "There are no harvesters registered yet.",
    removeQuestion: "Delete this harvester? This cannot be undone.",
    saved: "Harvester saved.",
    removed: "Harvester deleted.",
    logisticsSaved: "Transport and reception saved.",
    logisticsTitle: "Transport and mill reception",
    missingLogistics:
      "Some capacities are not declared. The plan will not be able to check those limits.",
    notDeclared: "Not declared",
    noCapacity: "No capacity (0 t/day)",
    ownData: "These values are my own; they are no longer simulated.",
    changeStatus: "Change availability",
    haPerDay: "ha/workday",
    tPerDay: "t/day",
    status: {
      available: "Available",
      maintenance: "Under maintenance",
      unavailable: "Unavailable",
    },
    fields: {
      name: "Harvester name",
      capacityHaPerDay: "Capacity (ha/workday)",
      status: "Availability",
      transportTPerDay: "Transport (t/day)",
      millReceptionTPerDay: "Mill reception (t/day)",
    },
    hints: {
      capacity: "Declared operating capacity per workday.",
      logistics: "Blank: not declared. 0: no capacity.",
    },
    capacity: {
      title: "Harvest capacity",
      available: "Available capacity",
      enabled: "Area cleared for harvest",
      deficit: "Shortfall for one workday",
      note: "Theoretical figure: it ignores weather, transport and reception. The shortfall is not a crop loss.",
    },
  },
  errors: {
    unknown: "Check this value.",
    summary: "Check the highlighted fields.",
    name_required: "Enter a name.",
    name_too_long: "Use at most 60 characters.",
    name_duplicate: "Another record already has that name.",
    area_invalid: "Enter a number greater than zero.",
    latitude_invalid: "Must be between -90 and 90.",
    longitude_invalid: "Must be between -180 and 180.",
    number_ambiguous:
      "Enter the number without a thousands separator; for example, 1200.",
    capacity_invalid: "Enter a number greater than zero.",
    daily_tonnes_invalid: "Enter 0 or a greater number, or leave it blank.",
    status_invalid: "Choose a status.",
    date_invalid: "Enter a valid date.",
    date_in_future: "The date cannot be in the future.",
    yield_invalid: "Enter a number greater than zero or leave it blank.",
    age_invalid: "Enter a number greater than zero or leave it blank.",
    brix_invalid: "Enter a number above 0 and up to 100, or leave it blank.",
  },
};
