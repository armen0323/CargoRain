"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { isAccountApproved } from "@/helpers/utils/account-status";
import { cn } from "@/helpers/utils/cn";
import { formatPlaceName, getCargoAgeDate, getCargoLocations, getCompanyHref, parsePrice } from "@/helpers/utils/cargo-format";
import { useAuthStore } from "@/store/auth.store";
import { CargoTags, CompanyFooter, PostedAge, Price, RouteTimeline, SpecGrid, useCapacitySpecs } from "./cargo-facts";
import { CompanyLockedNotice } from "./company-locked-notice";

interface LoadCardProps {
  cargo: Cargo;
  showCompanyName?: boolean;
  // Replaces the company footer, e.g. My Shipments' status and actions
  footer?: ReactNode;
  // Action at the right end of the footer, e.g. Favorites' heart
  trailing?: ReactNode;
  className?: string;
}

export const cardShell =
  "group relative flex h-full flex-col gap-4 rounded-3xl border border-border/60 bg-surface p-5 shadow-surface transition-[box-shadow,border-color,translate] duration-(--duration-normal) ease-out";

// A load on the Board. Same information as load-board's LoadCard, laid out
// for a desktop grid: tags + age, route timeline with price, a spec strip,
// then the posting company. The whole card links to the load (stretched link).
export function LoadCard({ cargo, showCompanyName, footer, trailing, className }: LoadCardProps) {
  const { t } = useTranslation();
  const { pickUp, delivery } = getCargoLocations(cargo);
  const isApproved = useAuthStore((s) => isAccountApproved(s.user));
  const specs = useCapacitySpecs({ dateLabel: t("load.pickUp"), date: cargo.pickUpDate, weight: cargo.weight, volume: cargo.volume });

  return (
    <article
      className={cn(
        cardShell,
        "hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-card-hover focus-within:border-accent/60",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <CargoTags truckType={cargo.truckType} shipmentType={cargo.shipmentType} />
        <PostedAge iso={getCargoAgeDate(cargo)} className="pt-0.5" />
      </div>

      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <RouteTimeline
            from={
              <Link
                href={`/freight/${cargo.id}`}
                className="block truncate outline-none after:absolute after:inset-0 after:rounded-3xl after:content-['']"
              >
                {formatPlaceName(pickUp)}
              </Link>
            }
            to={<span className="block truncate">{formatPlaceName(delivery)}</span>}
            distanceKm={cargo.distance}
          />
        </div>
        <Price price={parsePrice(cargo.price)} />
      </div>

      <SpecGrid items={specs} />

      <div className="mt-auto flex flex-col gap-3 border-t border-border/70 pt-3">
        {footer ?? (
          <>
            {showCompanyName && !cargo.company && !isApproved ? (
              <div className="flex min-h-10 items-center justify-between">
                <CompanyLockedNotice />
                {trailing && <div className="relative z-10">{trailing}</div>}
              </div>
            ) : (
              <CompanyFooter
                name={showCompanyName ? cargo.company?.companyName || t("load.viewCompany") : undefined}
                href={showCompanyName && cargo.company ? getCompanyHref(cargo.company, cargo.id) : undefined}
              >
                {trailing}
              </CompanyFooter>
            )}
          </>
        )}
      </div>
    </article>
  );
}

export function LoadCardSkeleton() {
  const bar = "animate-pulse rounded-md bg-muted/20";
  return (
    <div className={cn(cardShell, "hover:translate-y-0")} aria-hidden>
      <div className="flex justify-between">
        <div className={cn(bar, "h-5 w-24")} />
        <div className={cn(bar, "h-4 w-14")} />
      </div>
      <div className="flex gap-4">
        <div className="flex flex-1 flex-col gap-3">
          <div className={cn(bar, "h-5 w-3/4")} />
          <div className={cn(bar, "h-3 w-16")} />
          <div className={cn(bar, "h-5 w-2/3")} />
        </div>
        <div className={cn(bar, "h-7 w-20")} />
      </div>
      <div className={cn(bar, "h-14 w-full rounded-2xl")} />
      <div className="mt-auto flex items-center gap-3 border-t border-border/70 pt-3">
        <div className={cn(bar, "size-8 rounded-full")} />
        <div className={cn(bar, "h-4 w-32")} />
      </div>
    </div>
  );
}
