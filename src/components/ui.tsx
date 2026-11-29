import type { ComponentProps, ReactNode } from "react";
import { Icon, type IconName } from "./icons";

/** Encabezado común de las páginas. */
export function PageHeader({
  title,
  description,
  aside,
}: {
  title: string;
  description?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start gap-x-6 gap-y-4">
      <div className="mr-auto max-w-2xl">
        <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          {title}
        </h1>
        {description && <p className="mt-2 text-muted">{description}</p>}
      </div>
      {aside && <div className="flex flex-wrap items-center gap-2">{aside}</div>}
    </div>
  );
}

const BUTTON_STYLES = {
  primary: "bg-brand text-on-brand enabled:hover:bg-brand-hover",
  secondary: "border border-control bg-transparent enabled:hover:bg-surface-strong",
  danger:
    "border border-danger text-danger enabled:hover:bg-danger enabled:hover:text-on-danger",
};

export function Button({
  variant = "secondary",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: keyof typeof BUTTON_STYLES }) {
  return (
    <button
      type="button"
      className={`min-h-11 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-60 sm:min-h-10 ${BUTTON_STYLES[variant]} ${className}`}
      {...props}
    />
  );
}

/**
 * Cada tono significa una sola cosa en toda la aplicación:
 * success = habilitada · warning = riesgo · neutral = informativo · simulated = procedencia.
 */
const BADGE_STYLES = {
  success: "border-brand bg-brand text-on-brand",
  warning: "border-accent bg-accent text-on-accent",
  neutral: "border-surface-strong bg-surface-strong text-foreground",
  outline: "border-control text-foreground",
  simulated: "border-dashed border-control text-foreground",
};

export function Badge({
  tone = "neutral",
  icon,
  children,
}: {
  tone?: keyof typeof BADGE_STYLES;
  icon: IconName;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${BADGE_STYLES[tone]}`}
    >
      <Icon name={icon} className="size-3.5" />
      {children}
    </span>
  );
}

const NOTICE_STYLES = {
  warning: { box: "border-accent bg-warning-surface", icon: "warning" },
  error: { box: "border-danger bg-surface", icon: "error" },
} as const;

export function Notice({
  tone = "warning",
  children,
}: {
  tone?: keyof typeof NOTICE_STYLES;
  children: ReactNode;
}) {
  const { box, icon } = NOTICE_STYLES[tone];
  return (
    <div
      role="alert"
      className={`flex gap-2 rounded-lg border px-4 py-3 text-sm ${box}`}
    >
      <Icon
        name={icon}
        className={`mt-0.5 size-4 ${tone === "error" ? "text-danger" : ""}`}
      />
      <p>{children}</p>
    </div>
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
        className: `mt-1 min-h-11 w-full rounded-lg border bg-surface px-3 py-2 ${
          error ? "border-2 border-danger" : "border-control"
        }`,
      })}
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          className="mt-1 flex items-center gap-1 text-sm text-danger"
        >
          <Icon name="error" />
          {error}
        </p>
      )}
    </div>
  );
}
