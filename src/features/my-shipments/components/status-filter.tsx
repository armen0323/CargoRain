"use client";

import { useTranslation } from "react-i18next";
import { CARGO_STATUS_COLOR, FilterChips, TRUCK_STATUS_COLOR } from "@/components/cargo";
import { cargoStatusLabels } from "@/consts";

const LOAD_STATUSES = Object.keys(CARGO_STATUS_COLOR) as CargoStatus[];
const TRUCK_STATUSES = Object.keys(TRUCK_STATUS_COLOR) as TruckStatus[];

export const isCargoStatus = (value: string | null): value is CargoStatus => LOAD_STATUSES.includes(value as CargoStatus);
export const isTruckStatus = (value: string | null): value is TruckStatus => TRUCK_STATUSES.includes(value as TruckStatus);

interface StatusFilterProps {
  kind: "loads" | "trucks";
  value?: CargoStatus | TruckStatus;
  onChange: (status?: CargoStatus | TruckStatus) => void;
  // One line that scrolls sideways at any width (the sticky bar)
  isSingleLine?: boolean;
}

// All · Active · Covered …: one chip per status, with the status's own colour as a dot
export function StatusFilter({ kind, value, onChange, isSingleLine }: StatusFilterProps) {
  const { t } = useTranslation();
  const statuses =
    kind === "loads"
      ? LOAD_STATUSES.map((status) => ({ value: status, label: t(cargoStatusLabels[status]), color: CARGO_STATUS_COLOR[status] }))
      : TRUCK_STATUSES.map((status) => ({ value: status, label: t(`truck.statuses.${status}`), color: TRUCK_STATUS_COLOR[status] }));
  return (
    <FilterChips<CargoStatus | TruckStatus>
      label={t("myShipments.status")}
      items={[{ label: t("web.shipmentsPage.allStatuses") }, ...statuses]}
      value={value}
      onChange={onChange}
      isSingleLine={isSingleLine}
    />
  );
}
