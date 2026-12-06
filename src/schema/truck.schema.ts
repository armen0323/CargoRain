import { DefaultValues } from "react-hook-form";
import { z } from "zod";
import { SHIPMENT_TYPES, TRUCK_TYPES } from "../consts";

const placeSchema = z.object({
  lat: z.number(),
  lng: z.number(),
  place_id: z.string().min(1),
  address: z.string().min(1),
});

const toNumber = (value: string) => Number(value.replace(",", "."));

// Numeric inputs are kept as text in the form; this checks they parse to a number > 0
const positiveNumber = (requiredKey: string) =>
  z
    .string({ message: requiredKey })
    .trim()
    .min(1, { message: requiredKey })
    .refine((value) => toNumber(value) > 0, { message: "load.invalidNumber" });

// How many destinations a truck may list
export const MAX_TRUCK_DESTINATIONS = 3;

// The add-truck form. Messages are i18n keys — render them with t(error.message)
export const truckSchema = z.object({
  from: placeSchema.optional().refine(Boolean, {
    message: "truck.fromRequired",
  }),
  // Where the truck would like to go; empty means any direction
  destinations: z.array(placeSchema).max(MAX_TRUCK_DESTINATIONS),
  departureDate: z.date({ message: "truck.availableFromRequired" }),
  truckType: z.enum(TRUCK_TYPES, { message: "load.truckTypeRequired" }),
  shipmentType: z.enum(SHIPMENT_TYPES, {
    message: "truck.capacityTypeRequired",
  }),
  weight: positiveNumber("truck.weightRequired"),
  volume: positiveNumber("truck.volumeRequired"),
  price: z
    .string()
    .trim()
    .refine((value) => !value || toNumber(value) > 0, {
      message: "load.invalidNumber",
    }),
  comment: z.string().trim().max(1000),
});

export type TruckFormValues = z.input<typeof truckSchema>;

// A local calendar day as "YYYY-MM-DD" (not toISOString, which shifts to UTC
// and can land on the day before east of Greenwich)
const toCalendarDate = (date: Date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");

// Maps validated form values to the POST /truck body, dropping empty optional fields
export const toAddTruckPayload = (values: TruckFormValues): AddTruckPayload => {
  const price = values.price.trim();
  const comment = values.comment.trim();
  return {
    from: values.from as PlaceLocation,
    ...(values.destinations.length ? { destinations: values.destinations } : {}),
    departureDate: toCalendarDate(values.departureDate),
    truckType: values.truckType,
    shipmentType: values.shipmentType,
    weight: toNumber(values.weight),
    volume: toNumber(values.volume),
    ...(price ? { price: toNumber(price) } : {}),
    ...(comment ? { comment } : {}),
  };
};

// A post's API date ("2026-12-05T00:00:00.000Z") as the local calendar day it names
const fromApiDate = (iso: string) => {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, day);
};

// GET /truck/{id} → the edit form. Coordinates come with each point
export const truckToFormValues = (truck: TruckDetails): DefaultValues<TruckFormValues> => {
  const toPlace = (point: TruckDetailsPoint): PlaceLocation => ({ lat: point.lat, lng: point.lng, place_id: `${point.lat},${point.lng}`, address: point.address });
  return {
    from: toPlace(truck.from),
    destinations: truck.destinations.map(toPlace),
    departureDate: fromApiDate(truck.departureDate),
    truckType: truck.truckType,
    shipmentType: truck.shipmentType === "FTL" || truck.shipmentType === "LTL" ? truck.shipmentType : undefined,
    weight: String(truck.weight),
    volume: String(truck.volume),
    price: truck.price ? String(Number(truck.price)) : "",
    comment: truck.comment ?? "",
  };
};

// A blank add-truck form
export const emptyTruckFormValues: DefaultValues<TruckFormValues> = {
  destinations: [],
  price: "",
  weight: "",
  volume: "",
  comment: "",
};

// Add-truck steps, in order, and the fields validated before leaving each one
export const TRUCK_STEPS = ["where", "truck", "price"] as const;
export type TruckStep = (typeof TRUCK_STEPS)[number];

export const TRUCK_STEP_FIELDS: Record<TruckStep, (keyof TruckFormValues)[]> = {
  where: ["from", "destinations", "departureDate"],
  truck: ["truckType", "shipmentType", "weight", "volume"],
  price: ["price", "comment"],
};

// PUT /truck/{id}: only the fields that differ from the post as loaded. A new
// `from` makes the server route every destination again, so unchanged places stay out
export const toEditTruckPayload = (values: TruckFormValues, initial: TruckFormValues): EditTruckPayload => {
  const next = toAddTruckPayload(values);
  const before = toAddTruckPayload(initial);
  // An emptied destination list means "any direction" again
  const withDestinations = { ...next, destinations: next.destinations ?? [] };
  const beforeWithDestinations = { ...before, destinations: before.destinations ?? [] };
  const samePoint = (a?: PlaceLocation, b?: PlaceLocation) => a?.lat === b?.lat && a?.lng === b?.lng;
  return Object.fromEntries(
    Object.entries(withDestinations).filter(([key, value]) => {
      const old = beforeWithDestinations[key as keyof typeof beforeWithDestinations];
      if (key === "from") return !samePoint(value as PlaceLocation, old as PlaceLocation);
      if (key === "destinations") {
        const list = value as PlaceLocation[];
        const oldList = old as PlaceLocation[];
        return list.length !== oldList.length || list.some((point, i) => !samePoint(point, oldList[i]));
      }
      return JSON.stringify(value) !== JSON.stringify(old);
    }),
  );
};
