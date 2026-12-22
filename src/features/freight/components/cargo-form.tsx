"use client";

import { FormGrid } from "@/components/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, MapPin, Package, Truck, Wallet } from "lucide-react";
import { useForm, useFormContext, useWatch, type DefaultValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FormInput, FormTextArea } from "@/components/form/form-fields";
import { FormDateInput, FormLocation, FormRadioCards } from "@/components/form/form-controls";
import { StepForm } from "@/components/form/step-form";
import { loadTypes } from "@/consts";
import { formatFullDate, getPaymentSummary, getTruckTypeLabel } from "@/helpers/utils/cargo-format";
import { toPaymentTerms } from "@/schema/payment.schema";
import { CARGO_STEP_FIELDS, CARGO_STEPS, cargoSchema, type CargoFormValues, type CargoStep } from "@/schema/cargo.schema";
import { shipmentTypeOptions } from "./cargo-options";
import { PaymentStep } from "./payment-step";
import { RoutePreview } from "./route-preview";
import { SummaryList } from "./summary-list";
import { TruckTypeField } from "./truck-type-field";

interface CargoFormProps {
  defaultValues: DefaultValues<CargoFormValues>;
  onSubmit: (values: CargoFormValues) => void;
  isPending: boolean;
  // The last step's button: "Post freight" or "Save"
  submitLabel: string;
}

// The step-by-step load form (route → cargo → truck → payment → review), shared by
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
          {step === "truck" && <TruckTypeField control={form.control} name="truckType" />}
          {step === "payment" && <PaymentStep kind="load" />}
          {step === "review" && <ReviewStep onEdit={goToStep} />}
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

// The last look: everything entered, each row back to its step
function ReviewStep({ onEdit }: { onEdit: (step: CargoStep) => void }) {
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
      <FormTextArea control={control} name="comment" label={t("load.comment")} placeholder={t("load.commentPlaceholder")} maxLength={1000} />
      <SummaryList
        items={[
          { icon: MapPin, label: t("load.route"), value: `${values.pickUp?.address ?? ""} → ${values.delivery?.address ?? ""}`, onEdit: () => onEdit("route") },
          {
            icon: CalendarDays,
            label: t("load.pickUpDate"),
            value: values.pickUpDate ? formatFullDate(values.pickUpDate, t) : "",
            onEdit: () => onEdit("route"),
          },
          { icon: Package, label: t("load.cargoDetails"), value: cargoParts.join(" · "), onEdit: () => onEdit("cargo") },
          { icon: Truck, label: t("load.truckType"), value: values.truckType ? getTruckTypeLabel(values.truckType, t) : "", onEdit: () => onEdit("truck") },
          { icon: Wallet, label: t("load.price"), value: getPaymentSummary(values.price, toPaymentTerms(values.payment ?? {}), i18n.language, t), onEdit: () => onEdit("payment") },
        ]}
      />
    </>
  );
}
