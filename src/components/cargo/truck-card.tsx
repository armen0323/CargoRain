"use client";

import { ChevronUp } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/helpers/utils/cn";
import { formatPlaceName, getCargoAgeDate, parsePrice } from "@/helpers/utils/cargo-format";
import { CargoTags, CompanyFooter, PostedAge, Price, RouteTimeline, SpecGrid, useCapacitySpecs } from "./cargo-facts";
import { cardShell } from "./load-card";
import { TruckStatusChip } from "./status-chip";

interface TruckCardProps {
  truck: Truck;
  showCompanyName?: boolean;
  showStatus?: boolean;
  trailing?: ReactNode;
  className?: string;
}

// A posted free truck: where it is, where it can go (first destination + "+N"),
// the day it's free, free capacity and rate. Same structure as LoadCard
export function TruckCard({ truck, showCompanyName, showStatus, trailing, className }: TruckCardProps) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const from = truck.Locations.find((l) => l.type === "From");
  const destinations = truck.Locations.filter((l) => l.type === "To").sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const distanceKm = destinations.length === 1 ? destinations[0].distance : undefined;
  const moreCount = destinations.length - 1;
  const isExpired = truck.status === "expired";
  const specs = useCapacitySpecs({ dateLabel: t("truck.availableFrom"), date: truck.availableFrom, weight: truck.weight, volume: truck.volume });

  return (
    <article className={cn(cardShell, "hover:shadow-card-hover", className)}>
      <div className={cn("flex flex-1 flex-col gap-4", isExpired && "opacity-60")}>
        <div className="flex items-start justify-between gap-3">
          <CargoTags truckType={truck.truckType} shipmentType={truck.shipmentType}>
            {showStatus && <TruckStatusChip status={truck.status} />}
          </CargoTags>
          <PostedAge iso={getCargoAgeDate(truck)} className="pt-0.5" />
        </div>

        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <RouteTimeline
              from={<span className="block truncate">{formatPlaceName(from)}</span>}
              distanceKm={distanceKm}
              to={
                destinations.length ? (
                  <div className="flex flex-col gap-1">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="truncate">{formatPlaceName(destinations[0])}</span>
                      {moreCount > 0 && (
                        <button
                          type="button"
                          onClick={() => setExpanded((v) => !v)}
                          aria-expanded={expanded}
                          aria-label={t(expanded ? "truck.hideDestinations" : "truck.showDestinations")}
                          className="inline-flex h-6 shrink-0 items-center rounded-lg bg-accent-soft px-2 text-xs font-semibold text-accent-strong transition-colors hover:bg-accent-soft-hover"
                        >
                          {expanded ? <ChevronUp size={14} aria-hidden /> : `+${moreCount}`}
                        </button>
                      )}
                    </div>
                    {expanded &&
                      destinations.slice(1).map((d, i) => (
                        <span key={`${d.place_id}-${i}`} className="truncate text-sm font-medium text-muted">
                          {formatPlaceName(d)}
                        </span>
                      ))}
                  </div>
                ) : (
                  <span className="font-medium text-muted">{t("truck.anyDirection")}</span>
                )
              }
            />
          </div>
          <Price price={parsePrice(truck.price)} />
        </div>

        <SpecGrid items={specs} />
      </div>

      {(showCompanyName || trailing) && (
        <div className="mt-auto border-t border-border/70 pt-3">
          <CompanyFooter name={showCompanyName ? truck.company?.companyName : undefined}>{trailing}</CompanyFooter>
        </div>
      )}
    </article>
  );
}
