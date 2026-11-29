"use client";

import { errorText } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";
import { Field } from "./ui";

interface TextFieldProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  errorCode?: string;
  hint?: string;
  optional?: boolean;
  numeric?: boolean;
  autoFocus?: boolean;
}

export function TextField({
  id,
  name,
  label,
  value,
  onChange,
  errorCode,
  hint,
  optional,
  numeric,
  autoFocus,
}: TextFieldProps) {
  const { t } = useLanguage();
  return (
    <Field
      id={id}
      label={label}
      optionalLabel={optional ? t.common.optional : undefined}
      hint={hint}
      error={errorCode && errorText(errorCode, t)}
    >
      {(aria) => (
        <input
          {...aria}
          name={name}
          type="text"
          inputMode={numeric ? "decimal" : undefined}
          autoComplete="off"
          autoFocus={autoFocus}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </Field>
  );
}
