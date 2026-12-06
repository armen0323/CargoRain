"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { isAccountApproved } from "@/helpers/utils/account-status";
import { cn } from "@/helpers/utils/cn";
import { formatPlaceName, getCargoAgeDate, getCargoLocations, getCompanyHref, parsePrice } from "@/helpers/utils/cargo-format";
import { useAuthStore } from "@/store/auth.store";
import { CompanyLink, PostCardBody, usePostFacts } from "./cargo-facts";
import { CompanyLockedNotice } from "./company-locked-notice";
import { PostRow, usePostRowFacts } from "./post-row";

interface LoadCardProps {
  cargo: Cargo;
  showCompanyName?: boolean;
  // Extra rows under the load facts, e.g. My Shipments' status and actions
  footer?: ReactNode;
  // Action at the right end of the facts row, e.g. Favorites' heart
  trailing?: ReactNode;
  className?: string;
}

export const cardShell =
  "group relative flex h-full flex-col gap-5 rounded-3xl border border-border/60 bg-surface p-5 shadow-surface transition-[box-shadow,border-color,translate] duration-(--duration-normal) ease-out";

// A load on the Board, laid out as load-board's LoadCard: age and pick-up day on
// the left rail, the route with the price in the corner, then volume · weight ·
// truck type · km and the posting company. The whole card links to the load.
export function LoadCard({ cargo, showCompanyName, footer, trailing, className }: LoadCardProps) {
  const { t } = useTranslation();
  const { pickUp, delivery } = getCargoLocations(cargo);
  const facts = usePostFacts({ volume: cargo.volume, weight: cargo.weight, truckType: cargo.truckType, distanceKm: cargo.distance });

  const meta = showCompanyName ? <LoadCompany cargo={cargo} /> : undefined;

  return (
    <article className={cn(cardShell, "hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-card-hover focus-within:border-accent/60", className)}>
      <PostCardBody
        ageIso={getCargoAgeDate(cargo)}
        date={cargo.pickUpDate}
        dateLabel={t("load.pickUp")}
        from={
          <Link href={`/freight/${cargo.id}`} className="block truncate outline-none after:absolute after:inset-0 after:rounded-3xl after:content-['']">
            {formatPlaceName(pickUp)}
          </Link>
        }
        to={<span className="block truncate">{formatPlaceName(delivery)}</span>}
        price={parsePrice(cargo.price)}
        facts={facts}
        meta={meta}
        trailing={trailing}
      />
      {footer && <div className="relative z-10 mt-auto flex flex-col gap-3 border-t border-border/70 pt-3">{footer}</div>}
    </article>
  );
}

// The posting company's link; unapproved accounts don't get the company from
// the API, so they see why instead of a gap
function LoadCompany({ cargo }: { cargo: Cargo }) {
  const { t } = useTranslation();
  const isApproved = useAuthStore((s) => isAccountApproved(s.user));
  if (cargo.company) return <CompanyLink name={cargo.company.companyName || t("load.viewCompany")} href={getCompanyHref(cargo.company, cargo.id)} />;
  return isApproved ? null : <CompanyLockedNotice />;
}

// The same load as a Board row (desktop, inside PostList)
export function LoadRow({ cargo, showCompanyName }: { cargo: Cargo; showCompanyName?: boolean }) {
  const { t } = useTranslation();
  const { pickUp, delivery } = getCargoLocations(cargo);
  const { capacity, details } = usePostRowFacts({ volume: cargo.volume, weight: cargo.weight, truckType: cargo.truckType, distanceKm: cargo.distance });
  return (
    <PostRow
      ageIso={getCargoAgeDate(cargo)}
      date={cargo.pickUpDate}
      dateLabel={t("load.pickUp")}
      from={
        <Link href={`/freight/${cargo.id}`} className="block truncate outline-none after:absolute after:inset-0 after:content-['']">
          {formatPlaceName(pickUp)}
        </Link>
      }
      to={<span className="block truncate">{formatPlaceName(delivery)}</span>}
      capacity={capacity}
      details={details}
      company={showCompanyName ? <LoadCompany cargo={cargo} /> : undefined}
      price={parsePrice(cargo.price)}
    />
  );
}

export function LoadCardSkeleton() {
  const bar = "animate-pulse rounded-md bg-muted/20";
  return (
    <div className={cn(cardShell, "hover:translate-y-0")} aria-hidden>
      <div className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-4 gap-y-5">
        <div className="flex flex-col items-center gap-1.5">
          <div className={cn(bar, "size-5 rounded-full")} />
          <div className={cn(bar, "h-3 w-8")} />
        </div>
        <div className="flex gap-3">
          <div className="flex flex-1 flex-col gap-4">
            <div className={cn(bar, "h-5 w-3/4")} />
            <div className={cn(bar, "h-5 w-2/3")} />
          </div>
          <div className={cn(bar, "h-6 w-16")} />
        </div>
        <div className="flex flex-col items-center gap-1.5">
          <div className={cn(bar, "size-5 rounded-full")} />
          <div className={cn(bar, "h-3 w-8")} />
        </div>
        <div className="flex flex-col gap-2">
          <div className={cn(bar, "h-4 w-4/5")} />
          <div className={cn(bar, "h-4 w-1/3")} />
        </div>
      </div>
    </div>
  );
}
