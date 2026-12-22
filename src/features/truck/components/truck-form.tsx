"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, MapPin, Plus, Truck, Wallet, X } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useFormContext, useWatch, type DefaultValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { LocationSelect } from "@/components/cargo";
import { FormInput, FormTextArea } from "@/components/form/form-fields";
import { FormDateInput, FormLocation, FormRadioCards } from "@/components/form/form-controls";
import { StepForm } from "@/components/form/step-form";
import { Button, FormGrid, TextField } from "@/components/ui";
import { shipmentTypeOptions } from "@/features/freight/components/cargo-options";
import { PaymentStep } from "@/features/freight/components/payment-step";
import { RoutePreview } from "@/features/freight/components/route-preview";
import { SummaryList } from "@/features/freight/components/summary-list";
import { TruckTypeField } from "@/features/freight/components/truck-type-field";
import { formatFullDate, getPaymentSummary, getTruckTypeLabel } from "@/helpers/utils/cargo-format";
import { toPaymentTerms } from "@/schema/payment.schema";
import { MAX_TRUCK_DESTINATIONS, TRUCK_STEP_FIELDS, TRUCK_STEPS, truckSchema, type TruckFormValues, type TruckStep } from "@/schema/truck.schema";

interface TruckFormProps {
  defaultValues: DefaultValues<TruckFormValues>;
  onSubmit: (values: TruckFormValues) => void;
  isPending: boolean;
  submitLabel: string;
}

// The step-by-step truck form (where & when → truck & capacity → payment → review)
// (mobile: features/truck/components/truck-form.tsx)
export function TruckForm({ defaultValues, onSubmit, isPending, submitLabel }: TruckFormProps) {
  const form = useForm<TruckFormValues>({ resolver: zodResolver(truckSchema), mode: "onTouched", defaultValues });
  return (
    <StepForm
      form={form}
      steps={TRUCK_STEPS}
      stepFields={TRUCK_STEP_FIELDS}
      i18nPrefix="truck.addSteps"
      onSubmit={onSubmit}
      isPending={isPending}
      submitLabel={submitLabel}
      renderStep={(step, goToStep) => (
        <>
          {step === "where" && <WhereStep />}
          {step === "truck" && <CapacityStep />}
          {step === "payment" && <PaymentStep kind="truck" />}
          {step === "review" && <TruckReviewStep onEdit={goToStep} />}
        </>
      )}
    />
  );
}

const samePlace = (a: PlaceLocation, b: PlaceLocation) => a.place_id === b.place_id || (a.lat === b.lat && a.lng === b.lng);

// Step 1: where the truck is free, where it would like to go (none, one or several), from which day
function WhereStep() {
  const { t } = useTranslation();
  const { control } = useFormContext<TruckFormValues>();
  const [from, destinations = []] = useWatch({ control, name: ["from", "destinations"] });
  // Each pick adds a destination, so the picker starts empty again
  const [pickerKey, setPickerKey] = useState(0);
  const [isAdding, setIsAdding] = useState(false);

  return (
    <>
      <FormLocation control={control} name="from" label={t("truck.currentLocation")} placeholder={t("truck.selectFrom")} isRequired />
      <Controller
        control={control}
        name="destinations"
        render={({ field }) => {
          const list: PlaceLocation[] = field.value ?? [];
          const canAdd = list.length < MAX_TRUCK_DESTINATIONS;
          return (
            <TextField label={t("truck.to")} description={t("truck.toHint", { max: MAX_TRUCK_DESTINATIONS })}>
              {(p) => (
                <div className="flex flex-col gap-2">
                  {list.map((place, index) => (
                    <div key={`${place.place_id}-${index}`} className="flex min-h-12 items-center gap-3 rounded-field bg-field px-3 shadow-field">
                      <MapPin size={18} className="shrink-0 text-muted" aria-hidden />
                      <span className="flex min-w-0 flex-1 flex-col py-1.5">
                        <span className="text-xs font-medium text-muted">{t("truck.destination", { number: index + 1 })}</span>
                        <span className="truncate text-base text-foreground">{place.address}</span>
                      </span>
                      <Button variant="ghost" size="xs" isIconOnly aria-label={t("common.remove")} onClick={() => field.onChange(list.filter((_, i) => i !== index))}>
                        <X size={16} aria-hidden />
                      </Button>
                    </div>
                  ))}
                  {canAdd &&
                    (isAdding || list.length === 0 ? (
                      <LocationSelect
                        key={pickerKey}
                        {...p}
                        allowPickOnMap
                        autoFocus={isAdding}
                        placeholder={list.length ? t("truck.selectDestination") : t("truck.anyDirection")}
                        onChange={(place) => {
                          if (!place) return;
                          // A place already in the list isn't added twice
                          if (!list.some((d) => samePlace(d, place))) field.onChange([...list, place]);
                          setPickerKey((k) => k + 1);
                          setIsAdding(false);
                        }}
                      />
                    ) : (
                      <Button variant="tertiary" size="sm" className="w-fit" onClick={() => setIsAdding(true)}>
                        <Plus size={16} aria-hidden /> {t("truck.addDestination")}
                      </Button>
                    ))}
                </div>
              )}
            </TextField>
          );
        }}
      />
      {/* A route preview only makes sense for one destination */}
      {from && destinations.length === 1 && <RoutePreview pickUp={from} delivery={destinations[0]} />}
      <FormDateInput control={control} name="departureDate" label={t("truck.availableFrom")} isRequired className="sm:max-w-xs" />
    </>
  );
}

function CapacityStep() {
  const { t } = useTranslation();
  const { control } = useFormContext<TruckFormValues>();
  return (
    <>
      <TruckTypeField control={control} name="truckType" label={t("load.truckType")} />
      <FormRadioCards control={control} name="shipmentType" label={t("truck.capacityType")} isRequired options={shipmentTypeOptions(t, "truck.capacityTypeDesc")} />
      <FormGrid>
        <FormInput control={control} name="weight" label={t("truck.freeWeight")} inputMode="decimal" placeholder="0" end={t("common.kg")} isRequired />
        <FormInput control={control} name="volume" label={t("truck.freeVolume")} inputMode="decimal" placeholder="0" end={`${t("common.meter")}³`} isRequired />
      </FormGrid>
    </>
  );
}

function TruckReviewStep({ onEdit }: { onEdit: (step: TruckStep) => void }) {
  const { t, i18n } = useTranslation();
  const { control } = useFormContext<TruckFormValues>();
  const values = useWatch({ control });
  const availableFrom = values.departureDate ? formatFullDate(values.departureDate, t) : "";
  const destinations = values.destinations?.length ? values.destinations.map((d) => d?.address).join(", ") : t("truck.anyDirection");
  const truckParts = [
    values.truckType && getTruckTypeLabel(values.truckType, t),
    values.shipmentType,
    values.weight && `${values.weight} ${t("common.kg")}`,
    values.volume && `${values.volume} ${t("common.meter")}³`,
  ].filter(Boolean);

  return (
    <>
      <FormInput
        control={control}
        name="comodity"
        label={t("truck.commodity")}
        description={t("truck.commodityHint")}
        placeholder={t("truck.commodityPlaceholder")}
        maxLength={200}
      />
      <FormTextArea control={control} name="comment" label={t("load.comment")} placeholder={t("truck.commentPlaceholder")} maxLength={1000} />
      <SummaryList
        items={[
          { icon: MapPin, label: t("truck.location"), value: `${values.from?.address ?? ""} → ${destinations}`, onEdit: () => onEdit("where") },
          { icon: CalendarDays, label: t("truck.availableFrom"), value: availableFrom, onEdit: () => onEdit("where") },
          { icon: Truck, label: t("truck.truckAndCapacity"), value: truckParts.join(" · "), onEdit: () => onEdit("truck") },
          {
            icon: Wallet,
            label: t("truck.price"),
            value: getPaymentSummary(values.price, toPaymentTerms(values.payment ?? {}), i18n.language, t),
            onEdit: () => onEdit("payment"),
          },
        ]}
      />
    </>
  );
}
