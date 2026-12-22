"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FormDateInput } from "@/components/form/form-controls";
import { Button, Card } from "@/components/ui";
import { PaymentStep } from "@/features/freight/components/payment-step";
import { fromCalendarDate } from "@/schema/truck.schema";
import { useSaveOffer } from "@/features/offers/hooks/useOffers";
import { formatPrice, parsePrice } from "@/helpers/utils/cargo-format";
import { listingToOfferValues, offerSchema, toOfferPayload, type OfferFormValues } from "@/schema/offer.schema";

const startOfToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

// A load's pickup is a moment (its poster's midnight), so its day is the local one; an offer's is a plain calendar day
const loadDay = (iso: string) => {
  const date = new Date(iso);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
};

interface OfferFormProps {
  cargo: CargoDetails;
  // The offer already sent, when editing it: the form starts from this instead of the load
  sentOffer?: MyOffer;
}

// An offer on a load: the pickup day, the price and the payment
export function OfferForm({ cargo, sentOffer }: OfferFormProps) {
  const { t, i18n } = useTranslation();
  const { mutate: saveOffer, isPending } = useSaveOffer(cargo.id, !!sentOffer);
  const [defaultValues] = useState(() =>
    listingToOfferValues(
      sentOffer ? { ...sentOffer, date: sentOffer.pickUpDate ? fromCalendarDate(sentOffer.pickUpDate) : undefined } : { ...cargo, date: loadDay(cargo.pickUpDate) },
      startOfToday(),
    ),
  );
  const form = useForm<OfferFormValues>({ resolver: zodResolver(offerSchema), mode: "onTouched", defaultValues });
  const date = useWatch({ control: form.control, name: "pickUpDate" });
  const listingPrice = parsePrice(cargo.price);
  return (
    <FormProvider {...form}>
      <Card className="sm:p-6">
        <form noValidate onSubmit={form.handleSubmit((values) => saveOffer(toOfferPayload(values)))} className="flex flex-col gap-6">
          <FormDateInput
            control={form.control}
            name="pickUpDate"
            label={t("load.pickUpDate")}
            description={t(date ? "offers.dateHint" : "offers.optionalHint")}
            className="sm:max-w-sm"
          />
          <PaymentStep
            kind="load"
            isPriceRequired
            methodHint={t("offers.optionalHint")}
            priceHint={listingPrice != null ? t("offers.listingPrice", { price: formatPrice(listingPrice, i18n.language) }) : t("offers.noListingPrice")}
          />
          <div className="flex border-t border-separator pt-5">
            <Button type="submit" size="lg" className="ml-auto max-sm:w-full sm:min-w-40" isLoading={isPending}>
              {t(sentOffer ? "offers.save" : "offers.send")}
            </Button>
          </div>
        </form>
      </Card>
    </FormProvider>
  );
}
