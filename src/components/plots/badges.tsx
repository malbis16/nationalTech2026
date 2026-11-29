"use client";

import type { IconName } from "@/components/icons";
import { Badge } from "@/components/ui";
import type { PlotStatus } from "@/domain/models";
import { useLanguage } from "@/i18n/LanguageProvider";

export const STATUS_ICONS: Record<PlotStatus, IconName> = {
  follow_up: "clock",
  enabled: "check",
  harvested: "flag",
};

const STATUS_TONES = {
  follow_up: "neutral",
  enabled: "success",
  harvested: "outline",
} as const;

export function StatusBadge({ status }: { status: PlotStatus }) {
  const { t } = useLanguage();
  return (
    <Badge tone={STATUS_TONES[status]} icon={STATUS_ICONS[status]}>
      {t.plots.status[status]}
    </Badge>
  );
}

/** Procedencia del dato: usa borde discontinuo para no confundirse con una alerta. */
export function SimulatedBadge({ label }: { label?: string }) {
  const { t } = useLanguage();
  return (
    <Badge tone="simulated" icon="flask">
      {label ?? t.origin.simulated}
    </Badge>
  );
}
