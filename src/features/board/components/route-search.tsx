"use client";

import { ArrowRight, Search } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { LocationSelect } from "@/components/cargo";
import { Button } from "@/components/ui";
import { defaultFilterValues } from "@/helpers/utils/board-filters";
import { useActiveFilterValues, useBoardFiltersStore, type BoardKind } from "@/store/board-filters.store";

// Route search on the Board (mobile: board/route-search.tsx, a popover from the
// header pill). Pickup is required, delivery optional; Search saves the route as
// a filter chip and activates it. Searching without a pickup focuses that field.
// `inline`: "from → to [Search]" in the desktop toolbar; `stacked`: one field per
// line in the mobile search sheet, which closes via onSearched.
export function RouteSearch({ board, layout = "inline", onSearched }: { board: BoardKind; layout?: "inline" | "stacked"; onSearched?: () => void }) {
  const { t } = useTranslation();
  const pickupId = useId();
  const saveFilter = useBoardFiltersStore((s) => s.saveFilter);
  const activeValues = useActiveFilterValues(board);
  const [pickup, setPickup] = useState<PlaceLocation>();
  const [delivery, setDelivery] = useState<PlaceLocation>();

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!pickup) {
      document.getElementById(pickupId)?.focus();
      return;
    }
    // Keeps what the active filter narrows besides the route (filter sheet, day)
    saveFilter(board, { ...defaultFilterValues(), ...activeValues, pickup, delivery });
    setPickup(undefined);
    setDelivery(undefined);
    onSearched?.();
  };

  const isInline = layout === "inline";
  const isTruck = board === "truck";
  const fieldVariant = isInline ? "ghost" : "primary";

  return (
    <form
      role="search"
      aria-label={t(isTruck ? "truck.searchTrucks" : "load.searchLoads")}
      onSubmit={onSubmit}
      className={isInline ? "flex min-w-0 items-center gap-1" : "flex flex-col gap-3"}
    >
      <div className="min-w-0 flex-1">
        <LocationSelect
          id={pickupId}
          variant={fieldVariant}
          value={pickup}
          onChange={setPickup}
          aria-label={t(isTruck ? "truck.from" : "load.pickUpLocation")}
          placeholder={t(isTruck ? "truck.from" : "load.pickUpLocation")}
        />
      </div>
      {isInline && <ArrowRight size={16} className="shrink-0 text-muted" aria-hidden />}
      <div className="min-w-0 flex-1">
        <LocationSelect
          variant={fieldVariant}
          value={delivery}
          onChange={setDelivery}
          aria-label={t(isTruck ? "truck.to" : "load.deliveryLocation")}
          placeholder={t(isTruck ? "truck.anyDirection" : "load.anyDestination")}
        />
      </div>
      <Button type="submit" variant={isInline ? "secondary" : "primary"} size={isInline ? "sm" : "md"}>
        <Search size={isInline ? 16 : 18} aria-hidden /> {t("common.search")}
      </Button>
    </form>
  );
}
