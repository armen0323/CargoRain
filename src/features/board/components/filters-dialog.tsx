"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LocationSelect } from "@/components/cargo";
import { Button, Dialog, DialogFooter, Select, Slider, TextField } from "@/components/ui";
import { loadTypes, PRICE_CURRENCY_SYMBOL, truckTypes } from "@/consts";
import { defaultFilterValues, FILTER_BOUNDS, isDefaultFilter, isEmptyFilter } from "@/helpers/utils/board-filters";
import { formatNumber } from "@/helpers/utils/cargo-format";
import { useBoardFiltersStore } from "@/store/board-filters.store";

interface FiltersDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  // A saved filter to edit; none = a new filter
  filterId?: string | null;
}

// Board filters (mobile: app/(modal)/filters.tsx, a page sheet). Save stores the
// filter as a chip above the list and activates it; editing updates the chip.
export function FiltersDialog({ isOpen, onOpenChange, filterId }: FiltersDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} size="lg" variant="sheet" title={filterId ? t("load.editFilter") : t("common.filters")}>
      {/* Remounted per open, so the form starts from the edited filter (or defaults) */}
      {isOpen && <FiltersForm key={filterId ?? "new"} filterId={filterId} onDone={() => onOpenChange(false)} />}
    </Dialog>
  );
}

function FiltersForm({ filterId, onDone }: { filterId?: string | null; onDone: () => void }) {
  const { t, i18n } = useTranslation();
  const { savedFilters, updateFilter, setActiveFilter, saveFilter } = useBoardFiltersStore();
  const editing = savedFilters.find((f) => f.id === filterId);
  const [values, setValues] = useState<BoardFilterValues>(() => editing?.values ?? defaultFilterValues());
  const update = (patch: Partial<BoardFilterValues>) => setValues((prev) => ({ ...prev, ...patch }));
  const km = (v: number) => `${v} ${t("common.km")}`;

  const onSave = () => {
    if (editing && !isEmptyFilter(values)) {
      updateFilter(editing.id, values);
      setActiveFilter(editing.id);
    } else {
      saveFilter(values);
    }
    onDone();
  };

  const anyOption = { value: "", label: t("common.any") };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-4">
          <TextField label={t("load.pickUpLocation")}>
            {(p) => <LocationSelect {...p} value={values.pickup} onChange={(pickup) => update({ pickup })} placeholder={t("load.selectPickupLocation")} />}
          </TextField>
          {/* Radius only matters around a chosen place */}
          {values.pickup && (
            <Slider
              label={t("load.pickupRadius")}
              min={FILTER_BOUNDS.radius[0]}
              max={FILTER_BOUNDS.radius[1]}
              value={values.pickupRadius}
              onChange={(pickupRadius) => update({ pickupRadius })}
              format={km}
            />
          )}
        </div>
        <div className="flex flex-col gap-4">
          <TextField label={t("load.deliveryLocation")}>
            {(p) => <LocationSelect {...p} value={values.delivery} onChange={(delivery) => update({ delivery })} placeholder={t("load.selectDeliveryLocation")} />}
          </TextField>
          {values.delivery && (
            <Slider
              label={t("load.deliveryRadius")}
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
