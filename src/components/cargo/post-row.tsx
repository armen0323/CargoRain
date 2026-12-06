"use client";

import { LocateFixed, MapPin, type LucideIcon } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { formatNumber, formatShortDate, getTruckTypeLabel } from "@/helpers/utils/cargo-format";
import { cn } from "@/helpers/utils/cn";
import { useSettingsStore } from "@/store/settings.store";
import { PostedAge, Price } from "./cargo-facts";

// --- Board rows (desktop, xl+) ---
// Below lg the Board shows LoadCard / TruckCard; from lg on, one uniform row per
// post so loads can be compared down the columns, as on desktop load boards:
// when │ route │ load │ company │ price │ (action)

// Every row and the header share one column template, so the columns line up
const COLUMNS = "5rem minmax(0,1.5fr) minmax(0,1fr) minmax(0,1fr) 7.5rem";
const TRAILING_COLUMN = " 2.5rem";

interface PostListProps {
  // Column headers, in order: date, route, load, company, price
  columns: [ReactNode, ReactNode, ReactNode, ReactNode, ReactNode];
  // Reserve a last column for each row's action (Favorites' heart)
  hasTrailing?: boolean;
  children: ReactNode;
  className?: string;
  "aria-busy"?: boolean;
}

export function PostList({ columns, hasTrailing, children, className, ...rest }: PostListProps) {
  const style = { "--post-columns": COLUMNS + (hasTrailing ? TRAILING_COLUMN : "") } as CSSProperties;
  return (
    <div style={style} className={cn("overflow-hidden rounded-3xl border border-border/60 bg-surface shadow-surface", className)} {...rest}>
      <div aria-hidden className="grid grid-cols-(--post-columns) gap-x-4 border-b border-border/70 bg-background-secondary px-5 py-2.5 text-xs font-medium text-muted">
        {columns.map((label, i) => (
          <span key={i} className={cn("truncate", i === 4 && "text-right")}>
            {label}
          </span>
        ))}
      </div>
      <div className="divide-y divide-border/70">{children}</div>
    </div>
  );
}

interface PostRowProps {
  ageIso: string;
  date: string; // ISO; shown as a short day
  dateLabel: string; // for screen readers: "Pick-up", "Departure"
  from: ReactNode;
  to: ReactNode;
  fromIcon?: LucideIcon;
  toIcon?: LucideIcon;
  // Two short lines: "14 m³ · 4,000 kg" over "Van · 1,387 km"
  capacity: ReactNode;
  details: ReactNode;
  company?: ReactNode;
  price?: number | null;
  trailing?: ReactNode;
  // Cancelled / frozen posts fade out
  isDimmed?: boolean;
}

export function PostRow({
  ageIso,
  date,
  dateLabel,
  from,
  to,
  fromIcon: FromIcon = LocateFixed,
  toIcon: ToIcon = MapPin,
  capacity,
  details,
  company,
  price,
  trailing,
  isDimmed,
}: PostRowProps) {
  const locale = useSettingsStore((s) => s.locale);
  return (
    <article
      className={cn(
        "relative grid grid-cols-(--post-columns) items-center gap-x-4 px-5 py-4 transition-colors duration-(--duration-fast) hover:bg-default-soft focus-within:bg-default-soft",
        isDimmed && "[&>*]:opacity-60",
      )}
    >
      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium text-foreground tabular-nums">
          <span className="sr-only">{dateLabel}: </span>
          {formatShortDate(date, locale)}
        </span>
        <PostedAge iso={ageIso} />
      </div>

      <div className="flex min-w-0 flex-col gap-1.5 text-base font-medium text-foreground">
        <div className="flex min-w-0 items-center gap-2">
          <FromIcon size={16} className="shrink-0 text-muted" aria-hidden />
          <div className="min-w-0 flex-1">{from}</div>
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <ToIcon size={16} className="shrink-0 text-muted" aria-hidden />
          <div className="min-w-0 flex-1">{to}</div>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-1.5 text-sm tabular-nums">
        <span className="truncate font-medium text-foreground">{capacity}</span>
        <span className="truncate text-muted">{details}</span>
      </div>

      <div className="flex min-w-0 items-center">{company}</div>

      <Price price={price} short className="text-right text-lg" />

      {trailing && <div className="relative z-10 flex justify-end">{trailing}</div>}
    </article>
  );
}

export function PostRowSkeleton() {
  const bar = "animate-pulse rounded-md bg-muted/20";
  return (
    <div className="grid grid-cols-(--post-columns) items-center gap-x-4 px-5 py-4" aria-hidden>
      <div className="flex flex-col gap-2">
        <div className={cn(bar, "h-4 w-12")} />
        <div className={cn(bar, "h-3 w-8")} />
      </div>
      <div className="flex flex-col gap-2.5">
        <div className={cn(bar, "h-4 w-3/4")} />
        <div className={cn(bar, "h-4 w-2/3")} />
      </div>
      <div className="flex flex-col gap-2.5">
        <div className={cn(bar, "h-4 w-4/5")} />
        <div className={cn(bar, "h-4 w-1/2")} />
      </div>
      <div className={cn(bar, "h-4 w-3/4")} />
      <div className={cn(bar, "ml-auto h-5 w-16")} />
    </div>
  );
}

// A row's two fact lines: "14 m³ · 4,000 kg" and "Van · 1,387 km"
export function usePostRowFacts({ volume, weight, truckType, distanceKm }: { volume: number; weight: number; truckType: string; distanceKm?: number | null }) {
  const { t } = useTranslation();
  const locale = useSettingsStore((s) => s.locale);
  const capacity = (
    <>
      {formatNumber(volume, locale)} {t("common.meter")}
      <sup>3</sup> · {formatNumber(weight, locale)} {t("common.kg")}
    </>
  );
  const details = [getTruckTypeLabel(truckType, t), ...(distanceKm != null ? [`${formatNumber(distanceKm, locale)} ${t("common.km")}`] : [])].join(" · ");
  return { capacity, details };
}
