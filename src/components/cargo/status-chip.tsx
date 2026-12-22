"use client";

import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cargoStatusLabels } from "@/consts";
import { Chip, type ChipColor } from "@/components/ui/chip";

// Open → in progress → waiting on money → closed (load-board my-shipments/status-chip.tsx)
export const CARGO_STATUS_COLOR: Record<CargoStatus, ChipColor> = {
  active: "success",
  covered: "accent",
  "picked up": "accent",
  "in transit": "accent",
  delivered: "accent",
  "awaiting payment": "warning",
  completed: "default",
  cancelled: "danger",
  freeze: "default",
};

const DOT_COLOR: Record<ChipColor, string> = {
  success: "bg-success",
  accent: "bg-accent",
  warning: "bg-warning",
  danger: "bg-danger",
  default: "bg-muted",
  inverse: "bg-foreground",
};

// A status's colour as a dot, inside a status filter chip
export function StatusDot({ color }: { color: ChipColor }) {
  return <span aria-hidden className={`size-2 shrink-0 rounded-full ${DOT_COLOR[color]}`} />;
}

export function CargoStatusChip({ status, onClick }: { status: CargoStatus; onClick?: () => void }) {
  const { t } = useTranslation();
  return (
    <Chip size="sm" variant="soft" color={CARGO_STATUS_COLOR[status] ?? "default"} onClick={onClick} aria-label={onClick ? t("myShipments.status") : undefined}>
      {cargoStatusLabels[status] ? t(cargoStatusLabels[status]) : status}
      {onClick && <ChevronDown size={14} className="text-muted" aria-hidden />}
    </Chip>
  );
}

export const TRUCK_STATUS_COLOR: Record<TruckStatus, ChipColor> = { active: "success", cancelled: "danger", freeze: "default" };

export function TruckStatusChip({ status }: { status: TruckStatus }) {
  const { t } = useTranslation();
  return (
    <Chip size="sm" variant="soft" color={TRUCK_STATUS_COLOR[status]}>
      {t(`truck.statuses.${status}`)}
    </Chip>
  );
}

const MEMBER_STATUS_COLOR: Record<MemberStatus, ChipColor> = { active: "success", invited: "warning", disabled: "danger" };

export function MemberStatusChip({ status }: { status: MemberStatus }) {
  const { t } = useTranslation();
  return (
    <Chip size="sm" variant="soft" color={MEMBER_STATUS_COLOR[status]}>
      {t(`account.team.status.${status}`)}
    </Chip>
  );
}

export function RoleChip({ role }: { role: MemberRole }) {
  const { t } = useTranslation();
  return (
    <Chip size="sm" variant="tertiary" color={role === "admin" ? "accent" : "default"}>
      {t(`account.team.roles.${role}`)}
    </Chip>
  );
}
