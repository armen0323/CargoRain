"use client";

import { Calendar, Clock } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { formatAge, formatNumber, formatPrice, formatShortDate, getTruckTypeLabel } from "@/helpers/utils/cargo-format";
import { cn } from "@/helpers/utils/cn";
import { useNow } from "@/helpers/hooks/useNow";
import { useSettingsStore } from "@/store/settings.store";

// Shared pieces of LoadCard / TruckCard. A card always shows origin,
// destination, date, weight, volume, truck type, distance and price.

export function AgeBadge({ iso }: { iso: string }) {
  const { t } = useTranslation();
  const now = useNow();
  return (
    <div className="flex w-10 flex-col items-center gap-1 text-foreground">
      <Clock size={18} aria-hidden />
      <span className="min-h-[15px] text-[10px]">{now != null ? formatAge(iso, t, now) : ""}</span>
    </div>
  );
}

export function DateBadge({ iso }: { iso: string }) {
  const locale = useSettingsStore((s) => s.locale);
  return (
    <div className="flex w-10 flex-col items-center gap-1 text-foreground">
      <Calendar size={16} aria-hidden />
      <span className="text-[10px] font-medium whitespace-nowrap">{formatShortDate(iso, locale)}</span>
    </div>
  );
}

// Vertical origin → destination rail with the two place names
export function RouteLine({ from, to, fromIcon, toIcon }: { from: ReactNode; to: ReactNode; fromIcon: ReactNode; toIcon: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 gap-2">
      <div className="flex flex-col items-center gap-0.5 text-foreground">
        {fromIcon}
        <span className="h-3 w-0.5 bg-foreground" />
        {toIcon}
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 pb-1 text-sm">
        <div className="truncate">{from}</div>
        <div className="min-w-0">{to}</div>
      </div>
    </div>
  );
}

// m³ · kg · truck type · (shipment type) · km
export function CapacityFacts({
  volume,
  weight,
  truckType,
  shipmentType,
  distanceKm,
}: {
  volume: number;
  weight: number;
  truckType: string;
  shipmentType?: string;
  distanceKm?: number | null;
}) {
  const { t } = useTranslation();
  const locale = useSettingsStore((s) => s.locale);
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium">
      <li>
        {formatNumber(volume, locale)}
        {t("common.meter")}
        <sup>3</sup>
      </li>
      <li>
        {formatNumber(weight, locale)}
        {t("common.kg")}
      </li>
      <li>{getTruckTypeLabel(truckType, t)}</li>
      {shipmentType && <li>{shipmentType}</li>}
      {distanceKm != null && (
        <li>
          {formatNumber(distanceKm, locale)}
          {t("common.km")}
        </li>
      )}
    </ul>
  );
}

export function PriceTag({ price }: { price?: number | null }) {
  const { t } = useTranslation();
  const locale = useSettingsStore((s) => s.locale);
  return (
    <span className={cn("shrink-0 text-sm font-bold", price == null && "text-muted")}>
      {price != null ? formatPrice(price, locale) : t("load.negotiableShort")}
    </span>
  );
}
