import {
  hasAmbiguousThousands,
  parseDecimal,
  parseOptionalDecimal,
} from "./formNumbers";
import {
  logisticsSchema,
  machineSchema,
  type DataOrigin,
  type Logistics,
  type Machine,
  type MachineStatus,
} from "./models";
import { isNameTaken } from "./names";

export interface MachineFormValues {
  name: string;
  capacityHaPerDay: string;
  status: MachineStatus;
}

export type MachineFormErrors = Partial<
  Record<keyof MachineFormValues, string>
>;

export const EMPTY_MACHINE_FORM: MachineFormValues = {
  name: "",
  capacityHaPerDay: "",
  status: "available",
};

export function machineToForm(machine: Machine): MachineFormValues {
  return {
    name: machine.name,
    capacityHaPerDay: String(machine.capacityHaPerDay),
    status: machine.status,
  };
}

export function parseMachineForm(
  values: MachineFormValues,
  context: { id: string; origin: DataOrigin; otherMachines: Machine[] },
): { machine: Machine } | { errors: MachineFormErrors } {
  const errors: MachineFormErrors = {};
  if (hasAmbiguousThousands(values.capacityHaPerDay)) {
    errors.capacityHaPerDay = "number_ambiguous";
  }

  const result = machineSchema.safeParse({
    id: context.id,
    origin: context.origin,
    name: values.name,
    capacityHaPerDay: parseDecimal(values.capacityHaPerDay),
    status: values.status,
  });
  for (const issue of result.error?.issues ?? []) {
    errors[issue.path.at(-1) as keyof MachineFormValues] ??= issue.message;
  }
  if (isNameTaken(values.name, context.otherMachines)) {
    errors.name ??= "name_duplicate";
  }

  return result.success && Object.keys(errors).length === 0
    ? { machine: result.data }
    : { errors };
}

export interface LogisticsFormValues {
  transportTPerDay: string;
  millReceptionTPerDay: string;
}

export type LogisticsFormErrors = Partial<
  Record<keyof LogisticsFormValues, string>
>;

export function logisticsToForm(logistics: Logistics): LogisticsFormValues {
  return {
    transportTPerDay: logistics.transportTPerDay?.toString() ?? "",
    millReceptionTPerDay: logistics.millReceptionTPerDay?.toString() ?? "",
  };
}

export function parseLogisticsForm(
  values: LogisticsFormValues,
  origin: DataOrigin,
): { logistics: Logistics } | { errors: LogisticsFormErrors } {
  const errors: LogisticsFormErrors = {};
  for (const field of ["transportTPerDay", "millReceptionTPerDay"] as const) {
    if (hasAmbiguousThousands(values[field])) errors[field] = "number_ambiguous";
  }

  const result = logisticsSchema.safeParse({
    transportTPerDay: parseOptionalDecimal(values.transportTPerDay),
    millReceptionTPerDay: parseOptionalDecimal(values.millReceptionTPerDay),
    origin,
  });
  for (const issue of result.error?.issues ?? []) {
    errors[issue.path.at(-1) as keyof LogisticsFormValues] ??= issue.message;
  }

  return result.success && Object.keys(errors).length === 0
    ? { logistics: result.data }
    : { errors };
}
