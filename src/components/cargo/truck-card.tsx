"use client";

import { ChevronUp, Compass, MapPin, Truck as TruckIcon } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { isAccountApproved } from "@/helpers/utils/account-status";
import { cn } from "@/helpers/utils/cn";
import { formatPlaceName, parsePrice } from "@/helpers/utils/cargo-format";
import { CompanyLink, PostCardBody, usePostFacts } from "./cargo-facts";
import { CompanyLockedNotice } from "./company-locked-notice";
import { cardShell } from "./load-card";
import { PostRow, usePostRowFacts } from "./post-row";
import { TruckStatusChip } from "./status-chip";
import { Tooltip } from "@/components/ui/tooltip";
import { useAuthStore } from "@/store/auth.store";

interface TruckCardProps {
  truck: Truck;
  showCompanyName?: boolean;
  showStatus?: boolean;
  trailing?: ReactNode;
  className?: string;
}

// A posted free truck, laid out as load-board's TruckCard: where it starts,
// where it can go (first destination + "+N", or any direction), the departure
// day, what it can take and the rate.
export function TruckCard({ truck, showCompanyName, showStatus, trailing, className }: TruckCardProps) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const { from, destinations } = truck;
  const moreCount = destinations.length - 1;
  const isOff = truck.status === "cancelled" || truck.status === "freeze";
  const facts = usePostFacts({
    volume: truck.volume,
    weight: truck.weight,
    truckType: truck.truckType,
    distanceKm: destinations.length === 1 ? destinations[0].distance : undefined,
  });
  const company = showCompanyName && truck.company;
  const isApproved = useAuthStore((s) => isAccountApproved(s.user));
  // Unapproved accounts don't get the company from the API: say why, as on loads
  const isLocked = showCompanyName && !truck.company && !isApproved;

  const to = destinations.length ? (
    <div className="flex flex-col gap-1">
      <div className="flex min-w-0 items-center gap-2">
        <span className="truncate">{formatPlaceName(destinations[0])}</span>
        {moreCount > 0 && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-label={t(expanded ? "truck.hideDestinations" : "truck.showDestinations")}
            className="relative z-10 inline-flex h-6 shrink-0 items-center rounded-lg bg-accent-soft px-2 text-xs font-semibold text-accent-strong transition-colors hover:bg-accent-soft-hover"
          >
            {expanded ? <ChevronUp size={14} aria-hidden /> : `+${moreCount}`}
          </button>
        )}
      </div>
      {expanded &&
        destinations.slice(1).map((d, i) => (
          <span key={`${d.address}-${i}`} className="truncate text-sm text-muted">
            {formatPlaceName(d)}
          </span>
        ))}
    </div>
  ) : (
    <span className="text-muted">{t("truck.anyDirection")}</span>
  );

  const meta = isLocked ? (
    <CompanyLockedNotice />
  ) : company || (showStatus && truck.status) ? (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      {company && company.id && <CompanyLink name={company.companyName} href={`/company/${encodeURIComponent(company.id)}`} />}
      {company && !company.id && <span className="truncate text-base font-semibold text-accent-strong">{company.companyName}</span>}
      {showStatus && truck.status && <TruckStatusChip status={truck.status} />}
    </div>
  ) : undefined;

  return (
    <article className={cn(cardShell, "hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-card-hover focus-within:border-accent/60", className)}>
      <div className={cn(isOff && "opacity-60")}>
        <PostCardBody
          ageIso={truck.editedAt ?? truck.createdAt}
          date={truck.departureDate}
          dateLabel={t("truck.availableFrom")}
          fromIcon={TruckIcon}
          toIcon={destinations.length ? MapPin : Compass}
          from={
            <Link href={`/truck/${truck.id}`} className="block truncate outline-none after:absolute after:inset-0 after:rounded-3xl after:content-['']">
              {formatPlaceName(from)}
            </Link>
          }
          to={to}
          price={parsePrice(truck.price)}
          facts={facts}
          meta={meta}
          trailing={trailing}
        />
      </div>
    </article>
  );
}

// The same truck as a Board row (desktop, inside PostList). Further destinations
// sit behind "+N" in a tooltip instead of expanding the row.
export function TruckRow({ truck, showCompanyName, showStatus, trailing }: Omit<TruckCardProps, "className">) {
  const { t } = useTranslation();
  const { from, destinations } = truck;
  const isApproved = useAuthStore((s) => isAccountApproved(s.user));
  const { capacity, details } = usePostRowFacts({
    volume: truck.volume,
    weight: truck.weight,
    truckType: truck.truckType,
    distanceKm: destinations.length === 1 ? destinations[0].distance : undefined,
  });
  const company = showCompanyName && truck.company;

  const to = destinations.length ? (
    <div className="flex min-w-0 items-center gap-2">
      <span className="truncate">{formatPlaceName(destinations[0])}</span>
      {destinations.length > 1 && (
        <Tooltip
          className="relative z-10 shrink-0"
          content={destinations
            .slice(1)
            .map((d) => formatPlaceName(d))
            .join(" · ")}
        >
          <span
            tabIndex={0}
            className="inline-flex h-6 items-center rounded-lg bg-accent-soft px-2 text-xs font-semibold text-accent-strong outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            +{destinations.length - 1}
          </span>
        </Tooltip>
      )}
    </div>
  ) : (
    <span className="text-muted">{t("truck.anyDirection")}</span>
  );

  const companyCell =
    showCompanyName && !truck.company && !isApproved ? (
      <CompanyLockedNotice />
    ) : company || (showStatus && truck.status) ? (
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {company && company.id && <CompanyLink name={company.companyName} href={`/company/${encodeURIComponent(company.id)}`} />}
        {company && !company.id && <span className="truncate text-base font-semibold text-accent-strong">{company.companyName}</span>}
        {showStatus && truck.status && <TruckStatusChip status={truck.status} />}
      </div>
    ) : undefined;

  return (
    <PostRow
      ageIso={truck.editedAt ?? truck.createdAt}
      date={truck.departureDate}
      dateLabel={t("truck.availableFrom")}
      fromIcon={TruckIcon}
      toIcon={destinations.length ? MapPin : Compass}
      from={
        <Link href={`/truck/${truck.id}`} className="block truncate outline-none after:absolute after:inset-0 after:content-['']">
          {formatPlaceName(from)}
        </Link>
      }
      to={to}
      capacity={capacity}
      details={details}
      company={companyCell}
      price={parsePrice(truck.price)}
      trailing={trailing}
      isDimmed={truck.status === "cancelled" || truck.status === "freeze"}
    />
  );
}
