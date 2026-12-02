"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Avatar } from "@/components/ui/avatar";
import { useNow } from "@/helpers/hooks/useNow";
import { formatAge, formatNumber, formatPrice, formatShortDate, getTruckTypeLabel } from "@/helpers/utils/cargo-format";
import { cn } from "@/helpers/utils/cn";
import { useSettingsStore } from "@/store/settings.store";

// Building blocks shared by LoadCard and TruckCard. A card always shows
// origin, destination, date, weight, volume, truck type, distance and price.

// "3h ago" — computed in the browser (see useNow)
export function PostedAge({ iso, className }: { iso: string; className?: string }) {
  const { t } = useTranslation();
  const now = useNow();
  return (
    <span className={cn("text-xs whitespace-nowrap text-muted tabular-nums", className)}>
      {now != null ? `${formatAge(iso, t, now)} ${t("common.ago")}` : " "}
    </span>
  );
}

// Truck type + shipment type tags at the top of a card
export function CargoTags({ truckType, shipmentType, children }: { truckType: string; shipmentType?: string; children?: ReactNode }) {
  const { t } = useTranslation();
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
      <span className="inline-flex items-center rounded-lg bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent-strong">{getTruckTypeLabel(truckType, t)}</span>
      {shipmentType && (
        <span className="inline-flex items-center rounded-lg bg-default px-2 py-0.5 text-xs font-semibold text-default-foreground">{shipmentType}</span>
      )}
      {children}
    </div>
  );
}

export function Price({ price, className }: { price?: number | null; className?: string }) {
  const { t } = useTranslation();
  const locale = useSettingsStore((s) => s.locale);
  if (price == null) {
    return <span className={cn("text-sm font-medium whitespace-nowrap text-muted", className)}>{t("load.negotiable")}</span>;
  }
  return <span className={cn("text-xl font-bold tracking-tight whitespace-nowrap text-foreground tabular-nums", className)}>{formatPrice(price, locale)}</span>;
}

// Origin → destination timeline: hollow dot, dashed rail with the distance, filled pin
export function RouteTimeline({ from, to, distanceKm }: { from: ReactNode; to: ReactNode; distanceKm?: number | null }) {
  const { t } = useTranslation();
  const locale = useSettingsStore((s) => s.locale);
  return (
    <div className="grid min-w-0 grid-cols-[14px_1fr] gap-x-3">
      <span className="mt-1.5 size-3.5 rounded-full border-[3px] border-accent bg-surface" aria-hidden />
      <div className="min-w-0 text-base font-semibold text-foreground">{from}</div>

      <span className="mx-auto my-1 w-0 border-l-2 border-dashed border-border-secondary" aria-hidden />
      <div className="min-h-5 py-1 text-xs text-muted tabular-nums">
        {distanceKm != null && `${formatNumber(distanceKm, locale)} ${t("common.km")}`}
      </div>

      <span className="mt-1.5 size-3.5 rounded-full bg-accent ring-4 ring-accent-soft" aria-hidden />
      <div className="min-w-0 text-base font-semibold text-foreground">{to}</div>
    </div>
  );
}

// Labelled key facts in a tinted strip: date · weight · volume
export function SpecGrid({ items }: { items: { label: ReactNode; value: ReactNode }[] }) {
  return (
    <dl className="grid grid-cols-3 divide-x divide-border rounded-2xl bg-background-secondary py-2.5">
      {items.map((item, i) => (
        <div key={i} className="flex min-w-0 flex-col gap-0.5 px-3">
          <dt className="truncate text-[11px] font-medium tracking-wide text-muted uppercase">{item.label}</dt>
          <dd className="truncate text-sm font-semibold text-foreground tabular-nums">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

// Standard facts for a load / truck: [date, weight, volume]
export function useCapacitySpecs({ dateLabel, date, weight, volume }: { dateLabel: string; date: string; weight: number; volume: number }) {
  const { t } = useTranslation();
  const locale = useSettingsStore((s) => s.locale);
  return [
    { label: dateLabel, value: formatShortDate(date, locale) },
    { label: t("load.weight"), value: `${formatNumber(weight, locale)} ${t("common.kg")}` },
    {
      label: t("load.volume"),
      value: (
        <>
          {formatNumber(volume, locale)} {t("common.meter")}
          <sup>3</sup>
        </>
      ),
    },
  ];
}

// Footer: company avatar + name (its own link), and an action slot on the right
export function CompanyFooter({ name, href, children }: { name?: string; href?: string; children?: ReactNode }) {
  return (
    <div className="flex min-h-10 items-center gap-3">
      {name ? (
        <>
          <Avatar name={name} size="sm" className="size-8 text-[11px]" />
          {href ? (
            <Link href={href} className="relative z-10 min-w-0 flex-1 truncate text-sm font-semibold text-foreground hover:text-accent-strong hover:underline">
              {name}
            </Link>
          ) : (
            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">{name}</span>
          )}
        </>
      ) : (
        <span className="flex-1" />
      )}
      {children && <div className="relative z-10 flex shrink-0 items-center gap-2">{children}</div>}
    </div>
  );
}
