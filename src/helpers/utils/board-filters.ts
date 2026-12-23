import { loadTypes } from "@/consts";
import { TFunction } from "i18next";
import { getTruckTypeLabel } from "./cargo-format";
import { FEATURES } from "@/consts/features";

// Slider bounds; a range left at its bounds isn't sent to the API
export const FILTER_BOUNDS = {
  radius: [0, 100],
  price: [0, 100_000],
  weight: [0, 50_000],
  volume: [0, 120],
} as const;

export const DEFAULT_RADIUS_KM = 50;

export const defaultFilterValues = (): BoardFilterValues => ({
  pickupRadius: DEFAULT_RADIUS_KM,
  deliveryRadius: DEFAULT_RADIUS_KM,
  truckType: "",
  shipmentType: "",
  price: [...FILTER_BOUNDS.price],
  weight: [...FILTER_BOUNDS.weight],
  volume: [...FILTER_BOUNDS.volume],
  favoriteCompanies: false,
});

const isNarrowed = (range: [number, number], bounds: readonly [number, number]) => range[0] > bounds[0] || range[1] < bounds[1];

// A day saved while the Board had its day field narrows nothing while the field is hidden
const dayOf = (v: BoardFilterValues) => (FEATURES.boardDayFilter ? v.day : undefined);

// True when the values wouldn't narrow the board at all
export const isEmptyFilter = (v: BoardFilterValues) =>
  !v.favoriteCompanies &&
  !v.pickup &&
  !v.delivery &&
  !v.truckType &&
  !v.shipmentType &&
  !dayOf(v) &&
  !isNarrowed(v.price, FILTER_BOUNDS.price) &&
  !isNarrowed(v.weight, FILTER_BOUNDS.weight) &&
  !isNarrowed(v.volume, FILTER_BOUNDS.volume);

// True when every field is still at its default (untouched form)
// (a filter saved before a field existed gets that field's default)
export const isDefaultFilter = (v: BoardFilterValues) => JSON.stringify({ ...defaultFilterValues(), ...v }) === JSON.stringify(defaultFilterValues());

// Two filters are the same when they'd send the same query
export const isSameFilter = (a: BoardFilterValues, b: BoardFilterValues) => JSON.stringify(toBoardQuery(a)) === JSON.stringify(toBoardQuery(b));

// Sheet values → GET /cargo/board query params (only what actually narrows)
export const toBoardQuery = (v?: BoardFilterValues): CargoBoardFilters => {
  if (!v) return {};
  const query: CargoBoardFilters = {};
  if (v.favoriteCompanies) query.favoriteCompanies = true;
  if (v.pickup) {
    query.pickupLat = v.pickup.lat;
    query.pickupLng = v.pickup.lng;
    query.pickupRadius = v.pickupRadius;
  }
  if (v.delivery) {
    query.deliveryLat = v.delivery.lat;
    query.deliveryLng = v.delivery.lng;
    query.deliveryRadius = v.deliveryRadius;
  }
  if (v.truckType) query.truckType = v.truckType;
  if (v.shipmentType) query.shipmentType = v.shipmentType;
  if (isNarrowed(v.price, FILTER_BOUNDS.price)) {
    [query.minPrice, query.maxPrice] = v.price;
  }
  if (isNarrowed(v.weight, FILTER_BOUNDS.weight)) {
    [query.minWeight, query.maxWeight] = v.weight;
  }
  if (isNarrowed(v.volume, FILTER_BOUNDS.volume)) {
    [query.minVolume, query.maxVolume] = v.volume;
  }
  const day = dayOf(v);
  if (day) query.pickUpDate = day;
  return query;
};

// Sheet values → GET /truck/board query params: the same filter, with the
// truck's location as `from` and where it can go as `to`
export const toTruckBoardQuery = (v?: BoardFilterValues): TruckBoardFilters => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { pickupLat, pickupLng, pickupRadius, deliveryLat, deliveryLng, deliveryRadius, currency, pickUpDate, ...rest } = toBoardQuery(v);
  const query: TruckBoardFilters = rest;
  if (pickUpDate) query.departureDate = pickUpDate;
  if (pickupLat != null) {
    query.fromLat = pickupLat;
    query.fromLng = pickupLng;
    query.fromRadius = pickupRadius;
  }
  if (deliveryLat != null) {
    query.toLat = deliveryLat;
    query.toLng = deliveryLng;
    query.toRadius = deliveryRadius;
  }
  return query;
};

// First part of an address, e.g. "Yerevan, Armenia" → "Yerevan"
const shortPlace = (place?: PlaceLocation) => place?.address.split(",")[0].trim();

// Chip label, e.g. "Yerevan → Moscow · Van · FTL"
export const getFilterLabel = (v: BoardFilterValues, t: TFunction) => {
  const parts: string[] = [];
  const from = shortPlace(v.pickup);
  const to = shortPlace(v.delivery);
  if (from || to) parts.push(`${from ?? t("common.any")} → ${to ?? t("common.any")}`);
  if (v.truckType) parts.push(getTruckTypeLabel(v.truckType, t));
  const day = dayOf(v);
  if (day) parts.push(day.slice(8, 10) + "." + day.slice(5, 7));
  if (v.shipmentType) {
    // Short code (FTL/LTL) keeps chips compact
    parts.push(loadTypes.find((o) => o.value === v.shipmentType)?.value ?? v.shipmentType);
  }
  if (!parts.length) {
    if (isNarrowed(v.price, FILTER_BOUNDS.price)) parts.push(t("load.price"));
    if (isNarrowed(v.weight, FILTER_BOUNDS.weight)) parts.push(t("load.weight"));
    if (isNarrowed(v.volume, FILTER_BOUNDS.volume)) parts.push(t("load.volume"));
  }
  // Last, so a filter of only prices still names them: "Price · Favorites"
  if (v.favoriteCompanies) parts.push(t("load.favoritesOnlyChip"));
  return parts.join(" · ");
};

// How many things the filter narrows besides the route (the Filters button's count)
export const countFilterFields = (v?: BoardFilterValues) => {
  if (!v) return 0;
  return [
    v.truckType,
    v.shipmentType,
    v.favoriteCompanies,
    dayOf(v),
    isNarrowed(v.price, FILTER_BOUNDS.price),
    isNarrowed(v.weight, FILTER_BOUNDS.weight),
    isNarrowed(v.volume, FILTER_BOUNDS.volume),
  ].filter(Boolean).length;
};
