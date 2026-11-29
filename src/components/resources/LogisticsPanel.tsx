"use client";

import { useState, type SubmitEvent } from "react";
import { SimulatedBadge } from "@/components/plots/badges";
import { TextField } from "@/components/TextField";
import { Button, Notice } from "@/components/ui";
import type { Logistics } from "@/domain/models";
import {
  logisticsToForm,
  parseLogisticsForm,
  type LogisticsFormErrors,
  type LogisticsFormValues,
} from "@/domain/resourceForms";
import { formatNumber } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";

const FIELDS = ["transportTPerDay", "millReceptionTPerDay"] as const;

function LogisticsForm({
  logistics,
  onSave,
  onCancel,
}: {
  logistics: Logistics;
  onSave: (logistics: Logistics) => void;
  onCancel: () => void;
}) {
  const { t } = useLanguage();
  const [values, setValues] = useState<LogisticsFormValues>(
    logisticsToForm(logistics),
  );
  const [errors, setErrors] = useState<LogisticsFormErrors>({});
  const [ownData, setOwnData] = useState(false);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    // Solo el usuario puede declarar que los valores dejaron de ser simulados.
    const origin = ownData ? "user" : logistics.origin;
    const result = parseLogisticsForm(values, origin);
    if ("logistics" in result) {
      onSave(result.logistics);
      return;
    }
    setErrors(result.errors);
    const firstInvalid = FIELDS.find((field) => result.errors[field]);
    form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map((field, index) => (
          <TextField
            key={field}
            id={`logistics-${field}`}
            name={field}
            label={t.resources.fields[field]}
            hint={t.resources.hints.logistics}
            value={values[field]}
            onChange={(value) => {
              setValues((current) => ({ ...current, [field]: value }));
              setErrors((current) => ({ ...current, [field]: undefined }));
            }}
            errorCode={errors[field]}
            optional
            numeric
            autoFocus={index === 0}
          />
        ))}
      </div>
      {logistics.origin === "simulated" && (
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={ownData}
            onChange={(event) => setOwnData(event.target.checked)}
            className="size-5 accent-brand"
          />
          {t.resources.ownData}
        </label>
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

export function LogisticsPanel({
  logistics,
  onSave,
}: {
  logistics: Logistics;
  onSave: (logistics: Logistics) => void;
}) {
  const { locale, t } = useLanguage();
  const [editing, setEditing] = useState(false);
  const missing = FIELDS.some((field) => logistics[field] === null);

  return (
    <section
      aria-labelledby="logistics-title"
      className="space-y-4 rounded-lg border border-line bg-surface p-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 id="logistics-title" className="mr-auto font-semibold">
          {t.resources.logisticsTitle}
        </h3>
        {logistics.origin === "simulated" && <SimulatedBadge />}
        {!editing && (
          <Button
            onClick={() => setEditing(true)}
            aria-label={`${t.common.edit}: ${t.resources.logisticsTitle}`}
          >
            {t.common.edit}
          </Button>
        )}
      </div>

      {editing ? (
        <LogisticsForm
          logistics={logistics}
          onSave={(next) => {
            onSave(next);
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <>
          <dl className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map((field) => {
              const value = logistics[field];
              return (
                <div key={field}>
                  <dt className="text-xs text-muted">
                    {t.resources.fields[field]}
                  </dt>
                  <dd className="text-lg font-semibold">
                    {value === null
                      ? t.resources.notDeclared
                      : value === 0
                        ? t.resources.noCapacity
                        : `${formatNumber(value, locale)} ${t.resources.tPerDay}`}
                  </dd>
                </div>
              );
            })}
          </dl>
          {missing && <Notice>{t.resources.missingLogistics}</Notice>}
        </>
      )}
    </section>
  );
}
