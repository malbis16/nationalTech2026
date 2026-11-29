"use client";

import { useState } from "react";
import type { IconName } from "@/components/icons";
import { SimulatedBadge } from "@/components/plots/badges";
import { Badge, Button } from "@/components/ui";
import {
  MACHINE_STATUSES,
  type Machine,
  type MachineStatus,
} from "@/domain/models";
import { formatNumber } from "@/i18n/format";
import { useLanguage } from "@/i18n/LanguageProvider";

const STATUS_STYLES: Record<
  MachineStatus,
  { tone: "success" | "neutral" | "outline"; icon: IconName }
> = {
  available: { tone: "success", icon: "check" },
  maintenance: { tone: "neutral", icon: "wrench" },
  unavailable: { tone: "outline", icon: "ban" },
};

interface MachineCardProps {
  machine: Machine;
  onStatusChange: (status: MachineStatus) => void;
  onEdit: () => void;
  onRemove: () => void;
}

export function MachineCard({
  machine,
  onStatusChange,
  onEdit,
  onRemove,
}: MachineCardProps) {
  const { locale, t } = useLanguage();
  const [confirming, setConfirming] = useState(false);
  const { tone, icon } = STATUS_STYLES[machine.status];
  const selectId = `status-${machine.id}`;

  return (
    <li className="space-y-3 rounded-lg border border-line bg-surface p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <h4 className="mr-auto font-semibold break-words">{machine.name}</h4>
        <Badge tone={tone} icon={icon}>
          {t.resources.status[machine.status]}
        </Badge>
        {machine.origin === "simulated" && <SimulatedBadge />}
      </div>

      <p className="text-sm">
        <span className="text-lg font-semibold">
          {formatNumber(machine.capacityHaPerDay, locale)}
        </span>{" "}
        {t.resources.haPerDay}
      </p>

      <div>
        <label htmlFor={selectId} className="block text-xs text-muted">
          {t.resources.changeStatus}
          <span className="sr-only">: {machine.name}</span>
        </label>
        <select
          id={selectId}
          value={machine.status}
          onChange={(event) =>
            onStatusChange(event.target.value as MachineStatus)
          }
          className="mt-1 min-h-11 w-full rounded-md border border-control bg-background px-3 py-2 text-sm"
        >
          {MACHINE_STATUSES.map((status) => (
            <option key={status} value={status}>
              {t.resources.status[status]}
            </option>
          ))}
        </select>
      </div>

      {confirming ? (
        <div>
          <p className="mb-2 text-sm">{t.resources.removeQuestion}</p>
          <div className="flex gap-2">
            <Button variant="danger" onClick={onRemove}>
              {t.common.confirm}
            </Button>
            <Button autoFocus onClick={() => setConfirming(false)}>
              {t.common.cancel}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex gap-2">
          <Button
            onClick={onEdit}
            aria-label={`${t.common.edit}: ${machine.name}`}
          >
            {t.common.edit}
          </Button>
          <Button
            variant="danger"
            onClick={() => setConfirming(true)}
            aria-label={`${t.common.remove}: ${machine.name}`}
          >
            {t.common.remove}
          </Button>
        </div>
      )}
    </li>
  );
}
