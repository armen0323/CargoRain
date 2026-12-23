import { z } from "zod";
import { DefaultValues } from "react-hook-form";
import { SHIPMENT_TYPES, TRUCK_TYPES } from "../consts";
import { parsePrice } from "../helpers/utils/cargo-format";
import { toDayKey } from "../helpers/utils/days";
import { emptyPaymentFormValues, isSamePayment, paymentSchema, paymentTermsToFormValues, toPaymentTerms, type PaymentFormValues } from "./payment.schema";

const placeSchema = z.object({
  lat: z.number(),
  lng: z.number(),
  place_id: z.string().min(1),
  address: z.string().min(1),
});

// Numeric inputs are kept as text in the form; this checks they parse to a number > 0
const positiveNumber = (requiredKey: string) =>
  z
    .string({ message: requiredKey })
    .trim()
    .min(1, { message: requiredKey })
    .refine((value) => Number(value.replace(",", ".")) > 0, {
      message: "load.invalidNumber",
    });

// Messages are i18n keys — render them with t(error.message)
export const cargoSchema = z.object({
  pickUp: placeSchema.optional().refine(Boolean, { message: "load.pickupRequired" }),
  delivery: placeSchema.optional().refine(Boolean, { message: "load.deliveryRequired" }),
  pickUpDate: z.date({ message: "load.pickUpDateRequired" }),
  truckType: z.enum(TRUCK_TYPES, { message: "load.truckTypeRequired" }),
  shipmentType: z.enum(SHIPMENT_TYPES, {
    message: "load.freightTypeRequired",
  }),
  weight: positiveNumber("load.weightRequired"),
  volume: positiveNumber("load.volumeRequired"),
  // Optional — the shipper may leave it out and agree on a price off-app
  price: z
    .string()
    .trim()
    .refine((value) => !value || Number(value.replace(",", ".")) > 0, {
      message: "load.invalidNumber",
    }),
  payment: paymentSchema,
  comodity: z.string().trim().max(200),
  comment: z.string().trim().max(1000),
});

export type CargoFormValues = z.input<typeof cargoSchema>;

const toNumber = (value: string) => Number(value.replace(",", "."));

// Maps validated form values to the POST /cargo body, dropping empty optional fields
export const toAddCargoPayload = (values: CargoFormValues): AddCargoPayload => {
  const pickUp = values.pickUp as PlaceLocation;
  const delivery = values.delivery as PlaceLocation;
  const price = values.price.trim();
  return {
    pickUp,
    delivery,
    // The picked day at 00:00 UTC, as trucks have it: the Board's filter compares UTC days,
    // and local midnight is still the day before in UTC
    pickUpDate: `${toDayKey(values.pickUpDate)}T00:00:00.000Z`,
    truckType: values.truckType,
    shipmentType: values.shipmentType,
    weight: toNumber(values.weight),
    volume: toNumber(values.volume),
    ...(price ? { price: toNumber(price) } : {}),
    payment: toPaymentTerms(values.payment),
    ...(values.comodity.trim() ? { comodity: values.comodity.trim() } : {}),
    ...(values.comment.trim() ? { comment: values.comment.trim() } : {}),
  };
};

// A blank add-freight form
export const emptyCargoFormValues: DefaultValues<CargoFormValues> = {
  price: "",
  payment: emptyPaymentFormValues,
  weight: "",
  volume: "",
  comodity: "",
  comment: "",
};

// GET /cargo/{id} has no place_id on its points, so the current ones get this
// marker. It never reaches the API: edit only sends a point that changed, and a
// newly picked place brings its real place_id
const CURRENT_PLACE_ID = "current";

const toFormPlace = (point: CargoDetailsPoint | null) =>
  point
    ? {
        lat: point.lat,
        lng: point.lng,
        address: point.address,
        place_id: CURRENT_PLACE_ID,
      }
    : undefined;

const pick = <T extends string>(list: readonly T[], value?: string | null) => (list.includes(value as T) ? (value as T) : undefined);

// Fills the edit form from a load's details
export const cargoDetailsToFormValues = (cargo: CargoDetails): DefaultValues<CargoFormValues> => {
  const price = parsePrice(cargo.price);
  return {
    pickUp: toFormPlace(cargo.pickUp),
    delivery: toFormPlace(cargo.delivery),
    pickUpDate: new Date(cargo.pickUpDate),
    truckType: pick(TRUCK_TYPES, cargo.truckType),
    shipmentType: pick(SHIPMENT_TYPES, cargo.shipmentType),
    weight: String(cargo.weight),
    volume: String(cargo.volume),
    price: price != null ? String(price) : "",
    payment: paymentTermsToFormValues(cargo.payment),
    comodity: cargo.comodity ?? "",
    comment: cargo.comment ?? "",
  };
};

const samePlace = (a?: PlaceLocation, b?: PlaceLocation) => !!a && !!b && a.lat === b.lat && a.lng === b.lng && a.address === b.address;

// PUT /cargo/{id} body: only the fields that changed (the API keeps the rest).
// A cleared comment / commodity is sent as "" so it clears on the server too.
// A cleared price is sent as 0: the API can't null a price, and 0 reads as
// "no price" (negotiable) everywhere it's shown
export const toEditCargoPayload = (values: CargoFormValues, initial: DefaultValues<CargoFormValues>): EditCargoPayload => {
  const next = toAddCargoPayload(values);
  const payload: EditCargoPayload = {};
  const text = (value?: string) => value?.trim() ?? "";

  if (!samePlace(next.pickUp, initial.pickUp as PlaceLocation | undefined)) payload.pickUp = next.pickUp;
  if (!samePlace(next.delivery, initial.delivery as PlaceLocation | undefined)) payload.delivery = next.delivery;
  const initialDay = initial.pickUpDate as Date | undefined;
  if (!initialDay || toDayKey(values.pickUpDate) !== toDayKey(initialDay)) payload.pickUpDate = next.pickUpDate;
  if (next.truckType !== initial.truckType) payload.truckType = next.truckType;
  if (next.shipmentType !== initial.shipmentType) payload.shipmentType = next.shipmentType;
  if (next.weight !== toNumber(text(initial.weight))) payload.weight = next.weight;
  if (next.volume !== toNumber(text(initial.volume))) payload.volume = next.volume;
  const initialPrice = text(initial.price) ? toNumber(text(initial.price)) : 0;
  if ((next.price ?? 0) !== initialPrice) payload.price = next.price ?? 0;
  // Sent whole when anything in it changed
  if (!isSamePayment(values.payment, initial.payment as PaymentFormValues)) payload.payment = next.payment;
  if (text(values.comodity) !== text(initial.comodity)) payload.comodity = text(values.comodity);
  if (text(values.comment) !== text(initial.comment)) payload.comment = text(values.comment);
  return payload;
};

// Add-freight steps, in order, and the fields validated before leaving each one
export const CARGO_STEPS = ["route", "cargo", "truck", "payment", "review"] as const;
export type CargoStep = (typeof CARGO_STEPS)[number];

export const CARGO_STEP_FIELDS: Record<CargoStep, (keyof CargoFormValues)[]> = {
  route: ["pickUp", "delivery", "pickUpDate"],
  cargo: ["comodity", "shipmentType", "weight", "volume"],
  truck: ["truckType"],
  payment: ["price", "payment"],
  review: ["comment"],
};
