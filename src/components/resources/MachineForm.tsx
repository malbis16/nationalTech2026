"use client";

import { useRef, useState, type SubmitEvent } from "react";
import { TextField } from "@/components/TextField";
import { Button, Field } from "@/components/ui";
import {
  MACHINE_STATUSES,
  type Machine,
  type MachineStatus,
} from "@/domain/models";
import {
  EMPTY_MACHINE_FORM,
  machineToForm,
  parseMachineForm,
  type MachineFormErrors,
  type MachineFormValues,
} from "@/domain/resourceForms";
import { errorText } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";
import { newId } from "@/services/newId";

interface MachineFormProps {
  /** Cosechadora a editar; null para crear una nueva. */
  machine: Machine | null;
  otherMachines: Machine[];
  onSave: (machine: Machine) => void;
  onCancel: () => void;
}

export function MachineForm({
  machine,
  otherMachines,
  onSave,
  onCancel,
}: MachineFormProps) {
  const { t } = useLanguage();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(
    machine ? machineToForm(machine) : EMPTY_MACHINE_FORM,
  );
  const [errors, setErrors] = useState<MachineFormErrors>({});

  function setValue(field: keyof MachineFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = parseMachineForm(values, {
      id: machine?.id ?? newId("machine"),
      // Un dato de demostración editado sigue marcado como simulado.
      origin: machine?.origin ?? "user",
      otherMachines,
    });
    if ("machine" in result) {
      onSave(result.machine);
      return;
    }
    setErrors(result.errors);
    const firstInvalid = (["name", "capacityHaPerDay", "status"] as const).find(
      (field) => result.errors[field],
    );
    formRef.current
      ?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)
      ?.focus();
  }

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      aria-labelledby="machine-form-title"
      className="space-y-4 rounded-lg border border-line bg-surface p-4 shadow-sm"
    >
      <h4 id="machine-form-title" className="font-semibold">
        {machine ? t.resources.editTitle : t.resources.addTitle}
      </h4>
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField
          id="machine-name"
          name="name"
          label={t.resources.fields.name}
          value={values.name}
          onChange={(value) => setValue("name", value)}
          errorCode={errors.name}
          autoFocus
        />
        <TextField
          id="machine-capacity"
          name="capacityHaPerDay"
          label={t.resources.fields.capacityHaPerDay}
          hint={t.resources.hints.capacity}
          value={values.capacityHaPerDay}
          onChange={(value) => setValue("capacityHaPerDay", value)}
          errorCode={errors.capacityHaPerDay}
          numeric
        />
        <Field
          id="machine-status"
          label={t.resources.fields.status}
          error={errors.status && errorText(errors.status, t)}
        >
          {(aria) => (
            <select
              {...aria}
              name="status"
              value={values.status}
              onChange={(event) =>
                setValue("status", event.target.value as MachineStatus)
              }
            >
              {MACHINE_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {t.resources.status[status]}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>
      <div className="flex gap-2">
        <Button type="submit" variant="primary">
          {t.common.save}
        </Button>
        <Button onClick={onCancel}>{t.common.cancel}</Button>
      </div>
    </form>
  );
}
