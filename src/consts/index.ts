import type { IconTone } from "@/components/ui/icon-badge";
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

// API values for a load's or truck post's truck type (`truckType`). Labels are
// i18n keys, see `truckTypeGroups`
export const TRUCK_TYPES = [
  "Dump",
  "Van",
  "Box Truck", // the tent (curtainsider)
  "Refrigerated",
  "Flatbed",
  "Tanker",
  "Isoterm",
  "All Metal",
  "Container",
  "Multi Temp",
  "Open Top",
  "Lowboy",
  "Extendable",
  "Car Carrier",
  "Grain",
  "Livestock",
  "Timber",
  "Crane",
] as const;
export type TruckType = (typeof TRUCK_TYPES)[number];

type TruckTypeOption = { value: TruckType; label: string };
type TruckTypeGroup = { key: string; label: string; types: TruckTypeOption[] };

// Every truck type in its group, in the order the forms show them
export const truckTypeGroups: TruckTypeGroup[] = [
  {
    key: "closed",
    label: "load.truckGroups.closed",
    types: [
      { value: "Box Truck", label: "load.boxTruck" },
      { value: "Van", label: "load.van" },
      { value: "All Metal", label: "load.allMetal" },
      { value: "Container", label: "load.container" },
      { value: "Isoterm", label: "load.isoterm" },
    ],
  },
  {
    key: "refrigerated",
    label: "load.truckGroups.refrigerated",
    types: [
      { value: "Refrigerated", label: "load.refrigerated" },
      { value: "Multi Temp", label: "load.multiTemp" },
    ],
  },
  {
    key: "open",
    label: "load.truckGroups.open",
    types: [
      { value: "Flatbed", label: "load.flatbed" },
      { value: "Open Top", label: "load.openTop" },
      { value: "Dump", label: "load.dump" },
    ],
  },
  {
    key: "oversize",
    label: "load.truckGroups.oversize",
    types: [
      { value: "Lowboy", label: "load.lowboy" },
      { value: "Extendable", label: "load.extendable" },
    ],
  },
  {
    key: "special",
    label: "load.truckGroups.special",
    types: [
      { value: "Tanker", label: "load.tanker" },
      { value: "Car Carrier", label: "load.carCarrier" },
      { value: "Grain", label: "load.grain" },
      { value: "Livestock", label: "load.livestock" },
      { value: "Timber", label: "load.timber" },
      { value: "Crane", label: "load.crane" },
    ],
  },
];

// The same types as one flat list (the board filter, and naming a type)
export const truckTypes: SelectOption[] = truckTypeGroups.flatMap((group) => group.types);

// Each truck type's colour on the Board (filter chip dot, the row's truck badge), so a
// list can be read by colour. Values are UI kit tones; unknown types fall back to blue
export const TRUCK_TYPE_TONES: Record<string, IconTone> = {
  Refrigerated: "blue",
  "Box Truck": "amber",
  Van: "violet",
  Dump: "orange",
  Isoterm: "teal",
  Flatbed: "indigo",
  Tanker: "pink",
  "All Metal": "violet",
  Container: "amber",
  "Multi Temp": "blue",
  "Open Top": "indigo",
  Lowboy: "orange",
  Extendable: "orange",
  "Car Carrier": "pink",
  Grain: "amber",
  Livestock: "green",
  Timber: "green",
  Crane: "teal",
};
// The truck types offered as quick chips on the Board; the rest are in Filters
export const BOARD_QUICK_TRUCK_TYPES = ["Refrigerated", "Box Truck", "Van", "Dump", "Isoterm"];

// API values for a cargo's shipment type (POST /cargo → shipmentType); labels are i18n keys
export const SHIPMENT_TYPES = ["FTL", "LTL"] as const;
export type ShipmentType = (typeof SHIPMENT_TYPES)[number];

export const loadTypes: SelectOption[] = [
  { value: "FTL", label: "load.full" },
  { value: "LTL", label: "load.ltl" },
];

// Shipment prices are always in US dollars (the API has no currency field)
export const PRICE_CURRENCY_SYMBOL = "$";

// How a load or truck is paid (`payment.method`), in display order
export const PAYMENT_METHODS = ["bank_transfer", "cash", "card"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

// i18n keys
export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  bank_transfer: "load.paymentTerms.methods.bank_transfer",
  cash: "load.paymentTerms.methods.cash",
  card: "load.paymentTerms.methods.card",
};

// Countries offered at signup (ISO 3166-1 alpha-2, used as the form value).
// UI labels are `common.countries.<code>` i18n keys; the API gets `countryApiNames`.
export const COUNTRY_CODES = ["AM", "GE", "RU", "BY", "KZ", "KG", "UZ", "UA", "TR", "IR"] as const;

export type CountryCode = (typeof COUNTRY_CODES)[number];

// Only these can be picked at signup for now; the rest show in the list, disabled
export const ENABLED_COUNTRY_CODES: readonly CountryCode[] = ["AM"];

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
export const settableStatuses: CargoStatus[] = ["picked up", "in transit", "delivered", "awaiting payment", "completed", "cancelled"];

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
