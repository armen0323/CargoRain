"use client";

import { ArrowUpDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LocationSelect } from "@/components/cargo";
import { Button, Surface, Tooltip } from "@/components/ui";
import type { BoardKind } from "@/store/board-filters.store";
import type { ReactNode } from "react";

interface MapSearchProps {
  board: BoardKind;
  // Loads / Trucks switch, for combo companies
  tabs?: ReactNode;
  pickup?: PlaceLocation;
  delivery?: PlaceLocation;
  onChange: (route: { pickup?: PlaceLocation; delivery?: PlaceLocation }) => void;
}

// From and To on the accent's tint, as on the Board; choosing a place searches at once
export function MapSearch({ board, tabs, pickup, delivery, onChange }: MapSearchProps) {
  const { t } = useTranslation();
  return (
    <Surface variant="tint" padding="sm" className="flex flex-col gap-3">
      {tabs}
      <Surface padding="none" role="search" aria-label={t(board === "truck" ? "truck.searchTrucks" : "load.searchLoads")} className="flex items-center gap-1 pr-2">
        <div className="min-w-0 flex-1 divide-y divide-border">
          <LocationSelect
            variant="ghost"
            icon={<span aria-hidden className="size-2.5 rounded-full border-[2.5px] border-accent" />}
            value={pickup}
            onChange={(place) => onChange({ pickup: place, delivery })}
            aria-label={t("load.pickUpLocation")}
            placeholder={t("load.pickUpLocation")}
          />
          <LocationSelect
            variant="ghost"
            icon={<span aria-hidden className="size-2.5 rounded-full bg-success" />}
            value={delivery}
            onChange={(place) => onChange({ pickup, delivery: place })}
            aria-label={t("load.deliveryLocation")}
            placeholder={t("load.deliveryLocation")}
          />
        </div>
        <Tooltip content={t("web.boardPage.swap")}>
          <Button
            variant="outline"
            size="xs"
            isIconOnly
            aria-label={t("web.boardPage.swap")}
            disabled={!pickup && !delivery}
            onClick={() => onChange({ pickup: delivery, delivery: pickup })}
          >
            <ArrowUpDown size={16} aria-hidden />
          </Button>
        </Tooltip>
      </Surface>
    </Surface>
  );
}
