import {
  hasAmbiguousThousands,
  parseDecimal,
  parseOptionalDecimal,
} from "./formNumbers";
import {
  plotSchema,
  type DataOrigin,
  type Plot,
  type PlotStatus,
} from "./models";
import { isNameTaken } from "./names";

/** Valores tal como los escribe el usuario. */
export interface PlotFormValues {
  name: string;
  areaHa: string;
  latitude: string;
  longitude: string;
  status: PlotStatus;
  enabledSince: string;
  estimatedYieldTPerHa: string;
  caneAgeMonths: string;
  brixDegrees: string;
}

export type PlotFormField = keyof PlotFormValues;
export type PlotFormErrors = Partial<Record<PlotFormField, string>>;

/** Orden visual, usado para enfocar el primer campo con error. */
export const PLOT_FORM_FIELDS: PlotFormField[] = [
  "name",
  "areaHa",
  "latitude",
  "longitude",
  "status",
  "enabledSince",
  "estimatedYieldTPerHa",
  "caneAgeMonths",
  "brixDegrees",
];

export const EMPTY_PLOT_FORM: PlotFormValues = {
  name: "",
  areaHa: "",
  latitude: "",
  longitude: "",
  status: "follow_up",
  enabledSince: "",
  estimatedYieldTPerHa: "",
  caneAgeMonths: "",
  brixDegrees: "",
};

export function plotToForm(plot: Plot): PlotFormValues {
  return {
    name: plot.name,
    areaHa: String(plot.areaHa),
    latitude: String(plot.coordinates.latitude),
    longitude: String(plot.coordinates.longitude),
    status: plot.status,
    enabledSince: plot.enabledSince ?? "",
    estimatedYieldTPerHa: plot.estimatedYieldTPerHa?.toString() ?? "",
    caneAgeMonths: plot.caneAgeMonths?.toString() ?? "",
    brixDegrees: plot.brixDegrees?.toString() ?? "",
  };
}

interface PlotFormContext {
  id: string;
  origin: DataOrigin;
  today: string;
  /** Las demás parcelas, para detectar nombres repetidos. */
  otherPlots: Plot[];
}

export function parsePlotForm(
  values: PlotFormValues,
  { id, origin, today, otherPlots }: PlotFormContext,
): { plot: Plot } | { errors: PlotFormErrors } {
  // Al salir de «habilitada» la fecha deja de aplicar y se descarta.
  const enabledSince =
    values.status === "enabled" && values.enabledSince !== ""
      ? values.enabledSince
      : null;

  const result = plotSchema.safeParse({
    id,
    origin,
    name: values.name,
    areaHa: parseDecimal(values.areaHa),
    coordinates: {
      latitude: parseDecimal(values.latitude),
      longitude: parseDecimal(values.longitude),
    },
    status: values.status,
    enabledSince,
    estimatedYieldTPerHa: parseOptionalDecimal(values.estimatedYieldTPerHa),
    caneAgeMonths: parseOptionalDecimal(values.caneAgeMonths),
    brixDegrees: parseOptionalDecimal(values.brixDegrees),
  });

  const errors: PlotFormErrors = {};
  for (const field of ["areaHa", "estimatedYieldTPerHa"] as const) {
    if (hasAmbiguousThousands(values[field])) errors[field] = "number_ambiguous";
  }
  for (const issue of result.error?.issues ?? []) {
    const field = issue.path.at(-1) as PlotFormField;
    errors[field] ??= issue.message;
  }

  if (isNameTaken(values.name, otherPlots)) {
    errors.name ??= "name_duplicate";
  }
  if (enabledSince !== null && enabledSince > today) {
    errors.enabledSince ??= "date_in_future";
  }

  return result.success && Object.keys(errors).length === 0
    ? { plot: result.data }
    : { errors };
}
