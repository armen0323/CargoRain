export type SelectOption = {
  value: string;
  label: string;
};

// Backend OTPs (signup, password reset, change password) are 6 digits — validated server-side
export const OTP_LENGTH = 6;

// API values for a company's role; labels are `auth.*` i18n keys
export const COMPANY_TYPES = ["carrier", "customer"] as const;

export const companyTypes: SelectOption[] = [
  { value: "carrier", label: "Carrier" },
  { value: "customer", label: "Customer" },
];

// Company types offered at signup. Labels/descriptions are `auth.companyTypes.<value>.*` i18n keys.
export const SIGNUP_COMPANY_TYPES = ["carrier", "customer", "combo"] as const;
export type SignupCompanyType = (typeof SIGNUP_COMPANY_TYPES)[number];

export const signupCompanyTypeToApi: Record<SignupCompanyType, CompanyType> = {
  carrier: "carrier",
  customer: "customer",
  combo: "combo",
};

// API values for a cargo's truck type (POST /cargo → truckType); labels are i18n keys
export const TRUCK_TYPES = [
  "Dump",
  "Van",
  "Box Truck",
  "Refrigerated",
  "Flatbed",
  "Tanker",
  "Isoterm",
] as const;
export type TruckType = (typeof TRUCK_TYPES)[number];

export const truckTypes: SelectOption[] = [
  { value: "Dump", label: "load.dump" },
  { value: "Van", label: "load.van" },
  { value: "Box Truck", label: "load.boxTruck" },
  { value: "Refrigerated", label: "load.refrigerated" },
  { value: "Flatbed", label: "load.flatbed" },
  { value: "Tanker", label: "load.tanker" },
  { value: "Isoterm", label: "load.isoterm" },
];

// API values for a cargo's shipment type (POST /cargo → shipmentType); labels are i18n keys
export const SHIPMENT_TYPES = ["FTL", "LTL"] as const;
export type ShipmentType = (typeof SHIPMENT_TYPES)[number];

export const loadTypes: SelectOption[] = [
  { value: "FTL", label: "load.full" },
  { value: "LTL", label: "load.ltl" },
];

// Shipment prices are always in US dollars (the API has no currency field)
export const PRICE_CURRENCY_SYMBOL = "$";

// Countries offered at signup (ISO 3166-1 alpha-2, used as the form value).
// UI labels are `common.countries.<code>` i18n keys; the API gets `countryApiNames`.
export const COUNTRY_CODES = [
  "AM",
  "GE",
  "RU",
  "BY",
  "KZ",
  "KG",
  "UZ",
  "UA",
  "TR",
  "IR",
] as const;

export type CountryCode = (typeof COUNTRY_CODES)[number];

export const countryFlags: Record<CountryCode, string> = {
  AM: "🇦🇲",
  GE: "🇬🇪",
  RU: "🇷🇺",
  BY: "🇧🇾",
  KZ: "🇰🇿",
  KG: "🇰🇬",
  UZ: "🇺🇿",
  UA: "🇺🇦",
  TR: "🇹🇷",
  IR: "🇮🇷",
};

// English country names the API expects on register (e.g. "Armenia").
// Kept separate from the i18n labels so copy edits can't change the API value.
export const countryApiNames: Record<CountryCode, string> = {
  AM: "Armenia",
  GE: "Georgia",
  RU: "Russia",
  BY: "Belarus",
  KZ: "Kazakhstan",
  KG: "Kyrgyzstan",
  UZ: "Uzbekistan",
  UA: "Ukraine",
  TR: "Turkey",
  IR: "Iran",
};

// Load statuses in lifecycle order (CLAUDE.md §1.4). Labels are i18n keys
export const cargoStatusLabels: Record<CargoStatus, string> = {
  active: "myShipments.active",
  covered: "myShipments.covered",
  "picked up": "myShipments.pickedUp",
  "in transit": "myShipments.inTransit",
  delivered: "myShipments.delivered",
  "awaiting payment": "myShipments.awaitingPayment",
  completed: "myShipments.completed",
  cancelled: "myShipments.cancelled",
  freeze: "myShipments.freeze",
};

// What the status picker on My Shipments offers: every value PATCH
// /cargo/set-status accepts. The owner may set the carrier's steps too (picked
// up → delivered), by choice; the server has the final say on each transition
export const settableStatuses: CargoStatus[] = [
  "picked up",
  "in transit",
  "delivered",
  "awaiting payment",
  "completed",
  "cancelled",
];

// Nothing to change once a load is closed
export const finalStatuses: CargoStatus[] = ["completed", "cancelled", "freeze"];

// Picks that ask first: cancelling can't be undone, completing says you paid
export const confirmStatuses: CargoStatus[] = ["cancelled", "completed"];

// Board sort, sent as `sort` to GET /cargo/board (the values are the API's).
// With a price sort the server puts loads without a price last
export type BoardSort = "newest" | "oldest" | "price_desc" | "price_asc";
export const DEFAULT_BOARD_SORT: BoardSort = "newest";
// Labels are i18n keys
export const boardSortOptions: { value: BoardSort; label: string }[] = [
  { value: "newest", label: "load.sortNewest" },
  { value: "oldest", label: "load.sortOldest" },
  { value: "price_desc", label: "load.sortPriceHigh" },
  { value: "price_asc", label: "load.sortPriceLow" },
];
