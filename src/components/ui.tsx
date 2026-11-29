import type { ComponentProps, ReactNode } from "react";

const BUTTON_STYLES = {
  primary: "bg-brand text-white hover:opacity-90",
  secondary: "border border-line bg-surface hover:bg-surface-strong",
  danger: "border border-danger text-danger hover:bg-danger hover:text-white",
};

export function Button({
  variant = "secondary",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: keyof typeof BUTTON_STYLES }) {
  return (
    <button
      type="button"
      className={`rounded px-3 py-1.5 text-sm font-medium ${BUTTON_STYLES[variant]} ${className}`}
      {...props}
    />
  );
}

export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "brand" | "warning";
  children: ReactNode;
}) {
  const styles = {
    neutral: "bg-surface-strong text-foreground",
    brand: "bg-brand text-white",
    warning: "bg-warning-soft text-warning",
  };
  return (
    <span
      className={`rounded px-2 py-0.5 text-xs font-medium ${styles[tone]}`}
    >
      {children}
    </span>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded border border-warning bg-warning-soft px-3 py-2 text-sm text-warning"
    >
      {children}
    </p>
  );
}

interface FieldProps {
  id: string;
  label: string;
  optionalLabel?: string;
  hint?: string;
  error?: string;
  children: (aria: {
    id: string;
    "aria-invalid": boolean;
    "aria-describedby": string | undefined;
    className: string;
  }) => ReactNode;
}

/** Etiqueta, ayuda y error asociados al control para lectores de pantalla. */
export function Field({
  id,
  label,
  optionalLabel,
  hint,
  error,
  children,
}: FieldProps) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`]
    .filter(Boolean)
    .join(" ");
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
        {optionalLabel && (
          <span className="font-normal text-muted"> ({optionalLabel})</span>
        )}
      </label>
      {children({
        id,
        "aria-invalid": Boolean(error),
        "aria-describedby": describedBy || undefined,
        className: `mt-1 w-full rounded border bg-surface px-3 py-2 ${
          error ? "border-danger" : "border-line"
        }`,
      })}
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
