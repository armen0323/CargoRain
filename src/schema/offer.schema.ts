import { z } from "zod";
import { parsePrice } from "../helpers/utils/cargo-format";
import { offerPaymentSchema, paymentTermsToFormValues, toPaymentTerms } from "./payment.schema";
import { toCalendarDate } from "./truck.schema";

const toNumber = (value: string) => Number(value.replace(",", "."));

// An offer on a load: the price and, if they want, the pickup day and
// how it's paid.
// Messages are i18n keys
export const offerSchema = z.object({
  pickUpDate: z.date().optional(),
  price: z
    .string()
    .trim()
    .min(1, { message: "offers.priceRequired" })
    // The API takes up to 100,000,000 with two decimals
    .refine((value) => /^\d+([.,]\d{1,2})?$/.test(value) && toNumber(value) > 0 && toNumber(value) <= 100_000_000, { message: "load.invalidNumber" }),
  payment: offerPaymentSchema,
});

export type OfferFormValues = z.input<typeof offerSchema>;

export const toOfferPayload = (values: OfferFormValues): OfferPayload => ({
  price: toNumber(values.price),
  ...(values.pickUpDate ? { pickUpDate: toCalendarDate(values.pickUpDate) } : {}),
  ...(values.payment.method ? { payment: toPaymentTerms(values.payment) } : {}),
});

// Starts from what the load asks for; the user changes what they want to.
// A day already past is left for them to pick
export const listingToOfferValues = (
  listing: {
    date?: Date;
    price?: number | string | null;
    payment?: PaymentTerms | null;
  },
  today: Date,
) => {
  const { date } = listing;
  const price = parsePrice(listing.price);
  return {
    pickUpDate: date && date >= today ? date : undefined,
    price: price != null ? String(price) : "",
    payment: paymentTermsToFormValues(listing.payment),
  };
};
