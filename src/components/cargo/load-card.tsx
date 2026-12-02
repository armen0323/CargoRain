"use client";

import { Crosshair, MapPin } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { surfaceVariants } from "@/components/ui/surface";
import { isAccountApproved } from "@/helpers/utils/account-status";
import { cn } from "@/helpers/utils/cn";
import { formatPlaceName, getCargoAgeDate, getCargoLocations, getCompanyHref, parsePrice } from "@/helpers/utils/cargo-format";
import { useAuthStore } from "@/store/auth.store";
import { AgeBadge, CapacityFacts, DateBadge, PriceTag, RouteLine } from "./cargo-facts";
import { CompanyLockedNotice } from "./company-locked-notice";

interface LoadCardProps {
  cargo: Cargo;
  showCompanyName?: boolean;
  // Extra rows under the facts, e.g. My Shipments' status and actions
  footer?: ReactNode;
  // A small action at the right end of the facts row, e.g. Favorites' heart
  trailing?: ReactNode;
  className?: string;
}

// A load on the Board (load-board components/load-card.tsx). Same layout as
// mobile; on web the whole card is a link (stretched over the card) with a
// hover state, and the company name stays a separate link on top of it.
export function LoadCard({ cargo, showCompanyName, footer, trailing, className }: LoadCardProps) {
  const { t } = useTranslation();
  const { pickUp, delivery } = getCargoLocations(cargo);
  const isApproved = useAuthStore((s) => isAccountApproved(s.user));

  return (
    <article className={cn(surfaceVariants({ interactive: true }), "relative flex w-full flex-col gap-6", className)}>
      <div className="flex gap-6">
        <AgeBadge iso={getCargoAgeDate(cargo)} />
        <RouteLine
          fromIcon={<Crosshair size={20} aria-hidden />}
          toIcon={<MapPin size={20} aria-hidden />}
          from={
            <Link href={`/freight/${cargo.id}`} className="outline-none after:absolute after:inset-0 after:rounded-3xl after:content-['']">
              {formatPlaceName(pickUp)}
            </Link>
          }
          to={<span className="block truncate">{formatPlaceName(delivery)}</span>}
        />
        <PriceTag price={parsePrice(cargo.price)} />
      </div>
      <div className="flex gap-6">
        <DateBadge iso={cargo.pickUpDate} />
        <div className="min-w-0 flex-1">
          <CapacityFacts volume={cargo.volume} weight={cargo.weight} truckType={cargo.truckType} distanceKm={cargo.distance} />
          {/* Unapproved accounts don't get the company from the API: say why */}
          {showCompanyName && !cargo.company && !isApproved && <CompanyLockedNotice />}
          {showCompanyName && cargo.company && (
            <Link
              href={getCompanyHref(cargo.company, cargo.id)}
              className="relative z-10 mt-3 inline-block max-w-full truncate font-bold text-accent hover:underline"
            >
              {cargo.company.companyName || t("load.viewCompany")}
            </Link>
          )}
        </div>
        {trailing && <div className="relative z-10 self-end">{trailing}</div>}
      </div>
      {footer && <div className="relative z-10 -mt-3 flex flex-col gap-3">{footer}</div>}
    </article>
  );
}

export function LoadCardSkeleton() {
  return (
    <div className="flex flex-col gap-6 rounded-3xl bg-surface p-4 shadow-surface" aria-hidden>
      <div className="flex gap-6">
        <div className="size-10 animate-pulse rounded-lg bg-muted/30" />
        <div className="flex flex-1 flex-col gap-4">
          <div className="h-4 w-3/4 animate-pulse rounded bg-muted/30" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-muted/30" />
        </div>
        <div className="h-4 w-12 animate-pulse rounded bg-muted/30" />
      </div>
      <div className="h-3 w-1/2 animate-pulse rounded bg-muted/30" />
    </div>
  );
}
