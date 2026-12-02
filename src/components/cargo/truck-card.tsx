"use client";

import { ChevronUp, Compass, MapPin, Truck as TruckIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Chip } from "@/components/ui/chip";
import { Surface } from "@/components/ui/surface";
import { cn } from "@/helpers/utils/cn";
import { formatPlaceName, getCargoAgeDate, parsePrice } from "@/helpers/utils/cargo-format";
import { AgeBadge, CapacityFacts, DateBadge, PriceTag, RouteLine } from "./cargo-facts";
import { TruckStatusChip } from "./status-chip";

interface TruckCardProps {
  truck: Truck;
  showCompanyName?: boolean;
  showStatus?: boolean;
  trailing?: ReactNode;
  className?: string;
}

// A posted free truck (load-board components/truck-card.tsx): where it is,
// where it can go (first destination + "+N"), the day it's free, capacity, rate
export function TruckCard({ truck, showCompanyName, showStatus, trailing, className }: TruckCardProps) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const from = truck.Locations.find((l) => l.type === "From");
  const destinations = truck.Locations.filter((l) => l.type === "To").sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const distanceKm = destinations.length === 1 ? destinations[0].distance : undefined;
  const moreCount = destinations.length - 1;

  return (
    <Surface className={cn("flex w-full flex-col gap-6", className)}>
      <div className={cn("flex flex-col gap-6", truck.status === "expired" && "opacity-60")}>
        <div className="flex gap-6">
          <AgeBadge iso={getCargoAgeDate(truck)} />
          <RouteLine
            fromIcon={<TruckIcon size={20} aria-hidden />}
            toIcon={destinations.length ? <MapPin size={20} aria-hidden /> : <Compass size={20} aria-hidden />}
            from={formatPlaceName(from)}
            to={
              destinations.length ? (
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="truncate">{formatPlaceName(destinations[0])}</span>
                    {moreCount > 0 && (
                      <Chip
                        size="sm"
                        variant="soft"
                        color="accent"
                        onClick={() => setExpanded((v) => !v)}
                        aria-expanded={expanded}
                        aria-label={t(expanded ? "truck.hideDestinations" : "truck.showDestinations")}
                      >
                        {expanded ? <ChevronUp size={14} aria-hidden /> : `+${moreCount}`}
                      </Chip>
                    )}
                  </div>
                  {expanded &&
                    destinations.slice(1).map((d, i) => (
                      <span key={`${d.place_id}-${i}`} className="truncate">
                        {formatPlaceName(d)}
                      </span>
                    ))}
                </div>
              ) : (
                <span className="text-muted">{t("truck.anyDirection")}</span>
              )
            }
          />
          <PriceTag price={parsePrice(truck.price)} />
        </div>
        <div className="flex gap-6">
          <DateBadge iso={truck.availableFrom} />
          <div className="min-w-0 flex-1">
            <CapacityFacts volume={truck.volume} weight={truck.weight} truckType={truck.truckType} shipmentType={truck.shipmentType} distanceKm={distanceKm} />
          </div>
        </div>
        {((showCompanyName && truck.company) || trailing) && (
          <div className="-mt-2 flex items-center gap-3">
            <span className="flex-1 truncate font-bold text-accent">{showCompanyName ? truck.company?.companyName : ""}</span>
            {trailing}
          </div>
        )}
      </div>
      {showStatus && (
        <div>
          <TruckStatusChip status={truck.status} />
        </div>
      )}
    </Surface>
  );
}
