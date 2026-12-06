"use client";

import { FormGrid } from "@/components/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, MapPin, Package, Truck } from "lucide-react";
import { useForm, useFormContext, useWatch, type DefaultValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FormInput, FormTextArea } from "@/components/form/form-fields";
import { FormDateInput, FormLocation, FormRadioCards } from "@/components/form/form-controls";
import { StepForm } from "@/components/form/step-form";
import { loadTypes, PRICE_CURRENCY_SYMBOL } from "@/consts";
import { getTruckTypeLabel } from "@/helpers/utils/cargo-format";
import { CARGO_STEP_FIELDS, CARGO_STEPS, cargoSchema, type CargoFormValues, type CargoStep } from "@/schema/cargo.schema";
import { shipmentTypeOptions, truckGrid, truckTypeOptions } from "./cargo-options";
import { RoutePreview } from "./route-preview";
import { SummaryList } from "./summary-list";

interface CargoFormProps {
  defaultValues: DefaultValues<CargoFormValues>;
  onSubmit: (values: CargoFormValues) => void;
  isPending: boolean;
  // The last step's button: "Post freight" or "Save"
  submitLabel: string;
}

// The step-by-step load form (route → cargo → truck → price), shared by
// add-freight and edit-freight (mobile: features/freight/components/cargo-form.tsx)
export function CargoForm({ defaultValues, onSubmit, isPending, submitLabel }: CargoFormProps) {
  const form = useForm<CargoFormValues>({ resolver: zodResolver(cargoSchema), mode: "onTouched", defaultValues });
  return (
    <StepForm
      form={form}
      steps={CARGO_STEPS}
      stepFields={CARGO_STEP_FIELDS}
      i18nPrefix="load.addSteps"
      onSubmit={onSubmit}
      isPending={isPending}
      submitLabel={submitLabel}
      renderStep={(step, goToStep) => (
        <>
          {step === "route" && <RouteStep />}
          {step === "cargo" && <CargoDetailsStep />}
          {step === "truck" && <TruckStep />}
          {step === "price" && <PriceStep onEdit={goToStep} />}
        </>
      )}
    />
  );
}

function RouteStep() {
  const { t } = useTranslation();
  const { control } = useFormContext<CargoFormValues>();
  const [pickUp, delivery] = useWatch({ control, name: ["pickUp", "delivery"] });
  return (
    <>
      <FormGrid>
        <FormLocation control={control} name="pickUp" label={t("load.pickUpLocation")} placeholder={t("load.selectPickupLocation")} isRequired />
        <FormLocation control={control} name="delivery" label={t("load.deliveryLocation")} placeholder={t("load.selectDeliveryLocation")} isRequired />
      </FormGrid>
      <RoutePreview pickUp={pickUp} delivery={delivery} />
      <FormDateInput control={control} name="pickUpDate" label={t("load.pickUpDate")} isRequired className="sm:max-w-xs" />
    </>
  );
}

function CargoDetailsStep() {
  const { t } = useTranslation();
  const { control } = useFormContext<CargoFormValues>();
  return (
    <>
      <FormInput control={control} name="comodity" label={t("load.commodity")} description={t("load.commodityHint")} placeholder={t("load.commodityPlaceholder")} maxLength={200} />
      <FormRadioCards control={control} name="shipmentType" label={t("load.freightType")} isRequired options={shipmentTypeOptions(t, "load.shipmentTypeDesc")} />
      <FormGrid>
        <FormInput control={control} name="weight" label={t("load.weight")} inputMode="decimal" placeholder="0" end={t("common.kg")} isRequired />
        <FormInput control={control} name="volume" label={t("load.volume")} inputMode="decimal" placeholder="0" end={`${t("common.meter")}³`} isRequired />
      </FormGrid>
    </>
  );
}

function TruckStep() {
  const { t } = useTranslation();
  const { control } = useFormContext<CargoFormValues>();
  return <FormRadioCards control={control} name="truckType" options={truckTypeOptions(t)} gridClassName={truckGrid} />;
}

function PriceStep({ onEdit }: { onEdit: (step: CargoStep) => void }) {
  const { t, i18n } = useTranslation();
  const { control } = useFormContext<CargoFormValues>();
  const values = useWatch({ control });
  const shipmentLabel = loadTypes.find((o) => o.value === values.shipmentType)?.label;
  const cargoParts = [
    values.comodity?.trim(),
    shipmentLabel && t(shipmentLabel),
    values.weight && `${values.weight} ${t("common.kg")}`,
    values.volume && `${values.volume} ${t("common.meter")}³`,
  ].filter(Boolean);

  return (
    <>
      <FormInput
        control={control}
        name="price"
        label={t("load.price")}
        description={t("load.priceHint")}
        placeholder={t("load.enterShipmentPrice")}
        inputMode="decimal"
        start={PRICE_CURRENCY_SYMBOL}
        className="sm:max-w-xs"
      />
      <FormTextArea control={control} name="comment" label={t("load.comment")} placeholder={t("load.commentPlaceholder")} maxLength={1000} />
      <SummaryList
        items={[
          { icon: MapPin, label: t("load.route"), value: `${values.pickUp?.address ?? ""} → ${values.delivery?.address ?? ""}`, onEdit: () => onEdit("route") },
          {
            icon: CalendarDays,
            label: t("load.pickUpDate"),
            value: values.pickUpDate ? values.pickUpDate.toLocaleDateString(i18n.language, { day: "numeric", month: "long", year: "numeric" }) : "",
            onEdit: () => onEdit("route"),
          },
          { icon: Package, label: t("load.cargoDetails"), value: cargoParts.join(" · "), onEdit: () => onEdit("cargo") },
          { icon: Truck, label: t("load.truckType"), value: values.truckType ? getTruckTypeLabel(values.truckType, t) : "", onEdit: () => onEdit("truck") },
        ]}
      />
    </>
  );
}
