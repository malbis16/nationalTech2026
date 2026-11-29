"use client";

import { useRef, useState, type SubmitEvent } from "react";
import { Button, Field } from "@/components/ui";
import { todayInBolivia } from "@/domain/dates";
import { PLOT_STATUSES, type Plot, type PlotStatus } from "@/domain/models";
import {
  EMPTY_PLOT_FORM,
  parsePlotForm,
  PLOT_FORM_FIELDS,
  plotToForm,
  type PlotFormErrors,
  type PlotFormField,
} from "@/domain/plotForm";
import { errorText } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";
import { newId } from "@/services/newId";

interface PlotFormProps {
  /** Parcela a editar; null para crear una nueva. */
  plot: Plot | null;
  otherPlots: Plot[];
  onSave: (plot: Plot) => void;
  onCancel: () => void;
}

export function PlotForm({ plot, otherPlots, onSave, onCancel }: PlotFormProps) {
  const { t } = useLanguage();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(
    plot ? plotToForm(plot) : EMPTY_PLOT_FORM,
  );
  const [errors, setErrors] = useState<PlotFormErrors>({});
  const today = todayInBolivia();

  function setValue(field: PlotFormField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = parsePlotForm(values, {
      id: plot?.id ?? newId("plot"),
      // Un dato de demostración editado sigue marcado como simulado.
      origin: plot?.origin ?? "user",
      today,
      otherPlots,
    });
    if ("plot" in result) {
      onSave(result.plot);
      return;
    }
    setErrors(result.errors);
    const firstInvalid = PLOT_FORM_FIELDS.find((f) => result.errors[f]);
    formRef.current
      ?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)
      ?.focus();
  }

  function textField(
    field: PlotFormField,
    options: { hint?: string; optional?: boolean; numeric?: boolean } = {},
  ) {
    const code = errors[field];
    return (
      <Field
        id={`plot-${field}`}
        label={t.plots.fields[field]}
        optionalLabel={options.optional ? t.common.optional : undefined}
        hint={options.hint}
        error={code && errorText(code, t)}
      >
        {(aria) => (
          <input
            {...aria}
            name={field}
            type="text"
            inputMode={options.numeric ? "decimal" : undefined}
            autoComplete="off"
            // Lleva la vista al formulario al abrirlo.
            autoFocus={field === "name"}
            value={values[field]}
            onChange={(event) => setValue(field, event.target.value)}
          />
        )}
      </Field>
    );
  }

  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      aria-labelledby="plot-form-title"
      className="space-y-5 rounded-lg border border-line bg-surface p-4"
    >
      <h3 id="plot-form-title" className="font-semibold">
        {plot ? t.plots.editTitle : t.plots.addTitle}
      </h3>

      <div className="grid gap-4 sm:grid-cols-2">
        {textField("name", { hint: t.plots.hints.name })}
        {textField("areaHa", { hint: t.plots.hints.areaHa, numeric: true })}
        {textField("latitude", {
          hint: t.plots.hints.coordinates,
          // Sin teclado decimal: en algunos teléfonos no incluye el signo menos.
          numeric: false,
        })}
        {textField("longitude", { hint: t.plots.hints.coordinates })}
        <Field
          id="plot-status"
          label={t.plots.fields.status}
          hint={t.plots.hints.status}
          error={errors.status && errorText(errors.status, t)}
        >
          {(aria) => (
            <select
              {...aria}
              name="status"
              value={values.status}
              onChange={(event) =>
                setValue("status", event.target.value as PlotStatus)
              }
            >
              {PLOT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {t.plots.status[status]}
                </option>
              ))}
            </select>
          )}
        </Field>
        {values.status === "enabled" && (
          <Field
            id="plot-enabledSince"
            label={t.plots.fields.enabledSince}
            optionalLabel={t.common.optional}
            error={errors.enabledSince && errorText(errors.enabledSince, t)}
          >
            {(aria) => (
              <input
                {...aria}
                name="enabledSince"
                type="date"
                max={today}
                value={values.enabledSince}
                onChange={(event) =>
                  setValue("enabledSince", event.target.value)
                }
              />
            )}
          </Field>
        )}
      </div>

      <fieldset>
        <legend className="text-sm font-semibold">
          {t.plots.conditionTitle}
        </legend>
        <p className="mb-3 text-xs text-muted">{t.plots.conditionHint}</p>
        <div className="grid gap-4 sm:grid-cols-3">
          {textField("estimatedYieldTPerHa", {
            hint: t.plots.hints.estimatedYieldTPerHa,
            optional: true,
            numeric: true,
          })}
          {textField("caneAgeMonths", { optional: true, numeric: true })}
          {textField("brixDegrees", { optional: true, numeric: true })}
        </div>
      </fieldset>

      {hasErrors && (
        <p role="alert" className="text-sm text-danger">
          {t.errors.summary}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" variant="primary">
          {t.common.save}
        </Button>
        <Button onClick={onCancel}>{t.common.cancel}</Button>
      </div>
    </form>
  );
}
