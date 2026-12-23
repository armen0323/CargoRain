"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LocationSelect } from "@/components/cargo";
import { Button, DatePicker, Dialog, DialogFooter, Select, Slider, Switch, TextField } from "@/components/ui";
import { loadTypes, PRICE_CURRENCY_SYMBOL, truckTypes } from "@/consts";
import { defaultFilterValues, FILTER_BOUNDS, isDefaultFilter, isEmptyFilter } from "@/helpers/utils/board-filters";
import { formatNumber } from "@/helpers/utils/cargo-format";
import { fromDayKey, toDayKey } from "@/helpers/utils/days";
import { useActiveFilterValues, useBoardFilters, useBoardFiltersStore, type BoardKind } from "@/store/board-filters.store";

interface FiltersDialogProps {
  board: BoardKind;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  // A saved filter to edit; none = a new filter
  filterId?: string | null;
}

// Board filters (mobile: app/(modal)/filters.tsx, a page sheet). Save stores the
// filter as a chip above the list and activates it; editing updates the chip.
export function FiltersDialog({ board, isOpen, onOpenChange, filterId }: FiltersDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} size="xl" variant="sheet" title={filterId ? t("load.editFilter") : t("common.filters")}>
      {/* Remounted per open, so the form starts from the edited filter (or defaults) */}
      {isOpen && <FiltersForm key={`${board}-${filterId ?? "new"}`} board={board} filterId={filterId} onDone={() => onOpenChange(false)} />}
    </Dialog>
  );
}

function FiltersForm({ board, filterId, onDone }: { board: BoardKind; filterId?: string | null; onDone: () => void }) {
  const { t, i18n } = useTranslation();
  const { savedFilters } = useBoardFilters(board);
  const { updateFilter, setActiveFilter, saveFilter } = useBoardFiltersStore();
  const editing = savedFilters.find((f) => f.id === filterId);
  // The Filters button opens the form on what the board shows now (the active
  // filter), not on empty defaults; Save then reuses that chip or adds a new one.
  const activeValues = useActiveFilterValues(board);
  // A filter saved before a field existed gets that field's default
  const [values, setValues] = useState<BoardFilterValues>(() => ({ ...defaultFilterValues(), ...(editing?.values ?? activeValues) }));
  const isTruck = board === "truck";
  const update = (patch: Partial<BoardFilterValues>) => setValues((prev) => ({ ...prev, ...patch }));
  const km = (v: number) => `${v} ${t("common.km")}`;

  const onSave = () => {
    if (editing && !isEmptyFilter(values)) {
      updateFilter(board, editing.id, values);
      setActiveFilter(board, editing.id);
    } else {
      saveFilter(board, values);
    }
    onDone();
  };

  const anyOption = { value: "", label: t("common.any") };

  return (
    <div className="flex flex-col gap-6">
      <Switch
        checked={!!values.favoriteCompanies}
        onCheckedChange={(favoriteCompanies) => update({ favoriteCompanies })}
        label={
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="text-base font-medium text-foreground">{t("load.favoritesOnly")}</span>
            <span className="text-sm text-muted">{t(isTruck ? "load.favoritesOnlyTrucksDesc" : "load.favoritesOnlyDesc")}</span>
          </span>
        }
      />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-4">
          <TextField label={t(isTruck ? "truck.from" : "load.pickUpLocation")}>
            {(p) => (
              <LocationSelect {...p} value={values.pickup} onChange={(pickup) => update({ pickup })} placeholder={t(isTruck ? "truck.selectFrom" : "load.selectPickupLocation")} />
            )}
          </TextField>
          {/* Radius only matters around a chosen place */}
          {values.pickup && (
            <Slider
              label={t(isTruck ? "truck.fromRadius" : "load.pickupRadius")}
              min={FILTER_BOUNDS.radius[0]}
              max={FILTER_BOUNDS.radius[1]}
              value={values.pickupRadius}
              onChange={(pickupRadius) => update({ pickupRadius })}
              format={km}
            />
          )}
        </div>
        <div className="flex flex-col gap-4">
          <TextField label={t(isTruck ? "truck.to" : "load.deliveryLocation")}>
            {(p) => (
              <LocationSelect
                {...p}
                value={values.delivery}
                onChange={(delivery) => update({ delivery })}
                placeholder={t(isTruck ? "truck.anyDirection" : "load.selectDeliveryLocation")}
              />
            )}
          </TextField>
          {values.delivery && (
            <Slider
              label={t(isTruck ? "truck.toRadius" : "load.deliveryRadius")}
              min={FILTER_BOUNDS.radius[0]}
              max={FILTER_BOUNDS.radius[1]}
              value={values.deliveryRadius}
              onChange={(deliveryRadius) => update({ deliveryRadius })}
              format={km}
            />
          )}
        </div>
        <TextField label={t("load.truckType")}>
          {(p) => (
            <Select
              {...p}
              value={values.truckType}
              onChange={(truckType) => update({ truckType })}
              options={[anyOption, ...truckTypes.map((o) => ({ value: o.value, label: t(o.label) }))]}
            />
          )}
        </TextField>
        <TextField label={t("load.freightType")}>
          {(p) => (
            <Select
              {...p}
              value={values.shipmentType}
              onChange={(shipmentType) => update({ shipmentType })}
              options={[anyOption, ...loadTypes.map((o) => ({ value: o.value, label: t(o.label) }))]}
            />
          )}
        </TextField>
        <TextField label={t(isTruck ? "truck.availableFrom" : "load.pickUpDate")}>
          {(p) => (
            <DatePicker
              {...p}
              value={fromDayKey(values.day)}
              min="today"
              isClearable
              placeholder={t("web.boardPage.anyDayLong")}
              onChange={(date) => update({ day: date ? toDayKey(date) : undefined })}
            />
          )}
        </TextField>
      </div>
      <Slider
        label={t("load.price")}
        min={FILTER_BOUNDS.price[0]}
        max={FILTER_BOUNDS.price[1]}
        step={1000}
        value={values.price}
        onChange={(price) => update({ price })}
        format={(v) => `${PRICE_CURRENCY_SYMBOL}${formatNumber(v, i18n.language)}`}
      />
      <Slider
        label={t("load.weight")}
        min={FILTER_BOUNDS.weight[0]}
        max={FILTER_BOUNDS.weight[1]}
        step={100}
        value={values.weight}
        onChange={(weight) => update({ weight })}
        format={(v) => `${formatNumber(v, i18n.language)} ${t("common.kg")}`}
      />
      <Slider
        label={t("load.volume")}
        min={FILTER_BOUNDS.volume[0]}
        max={FILTER_BOUNDS.volume[1]}
        value={values.volume}
        onChange={(volume) => update({ volume })}
        format={(v) => `${v} ${t("common.meter")}³`}
      />
      <DialogFooter>
        {/* Clears the form only; nothing is saved until Save */}
        <Button variant="tertiary" onClick={() => setValues(defaultFilterValues())} disabled={isDefaultFilter(values)}>
          {t("common.reset")}
        </Button>
        <Button onClick={onSave}>{t("common.save")}</Button>
      </DialogFooter>
    </div>
  );
}
