import { TFunction } from "i18next";
import { PAYMENT_METHOD_LABELS, PRICE_CURRENCY_SYMBOL, truckTypes } from "@/consts";

// Tolerates a load without `Locations` (an unexpected API shape) instead of crashing the card
export const getCargoLocations = (cargo: Cargo) => ({
  pickUp: cargo.Locations?.find((l) => l.type === "PickUp"),
  delivery: cargo.Locations?.find((l) => l.type === "Delivery"),
});

// Platform loads come with `company.id: null`; they open the same company page under this id
export const PLATFORM_COMPANY_ID = "platform";

// The lists that link straight to a company: `?from=` on its page, so Back returns to that list
export const COMPANY_BACK_LISTS = {
  board: { href: "/board", label: "tabs.board" },
  carriers: { href: "/board?view=carrier", label: "tabs.board" },
  favorites: { href: "/favorites", label: "tabs.favorites" },
  "favorite-trucks": { href: "/favorites?view=trucks", label: "tabs.favorites" },
} as const;
export type CompanyBackList = keyof typeof COMPANY_BACK_LISTS;
export const isCompanyBackList = (value: string | null): value is CompanyBackList => value != null && Object.hasOwn(COMPANY_BACK_LISTS, value);

// The load tells the company page where to read the company's contacts from.
// `from`: the list the link is in; without it Back goes to the load itself.
// Web: a URL string (mobile returned an expo-router `{ pathname, params }` object)
export const getCompanyHref = (company: CargoCompany, cargoId: string, from?: CompanyBackList) => {
  const id = company.id ?? PLATFORM_COMPANY_ID;
  const query = new URLSearchParams({ name: company.companyName, cargoId, ...(from && { from }) });
  return `/company/${encodeURIComponent(id)}?${query}`;
};

// Straight-line (great-circle) distance; the API doesn't send a route distance yet
export const getDistanceKm = (a?: CargoLocation, b?: CargoLocation) => {
  if (typeof a?.lat !== "number" || typeof a?.lng !== "number" || typeof b?.lat !== "number" || typeof b?.lng !== "number") return undefined;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(6371 * 2 * Math.asin(Math.sqrt(h)));
};

// "5m", "3h", "2d" — the compact age badge on a load card
// `now` comes from useNow() on the web so prerendering never reads the clock
export const formatAge = (iso: string, t: TFunction, now: number = Date.now()) => {
  const seconds = Math.max(0, (now - new Date(iso).getTime()) / 1000);
  if (seconds < 3600) return `${Math.max(1, Math.floor(seconds / 60))}${t("common.m")}`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}${t("common.h")}`;
  return `${Math.floor(seconds / 86400)}${t("common.d")}`;
};

// When a load's or truck's age counts from: its last edit, or its posting if never edited
export const getCargoAgeDate = (post: { createdAt: string; editedAt?: string | null }) => post.editedAt || post.createdAt;

export const formatNumber = (value: number, locale: string) => {
  try {
    return new Intl.NumberFormat(locale).format(value);
  } catch {
    return String(value);
  }
};

// The API sends price as a decimal string ("400.00"); returns undefined when there's no usable price.
// 0 also means no price: the API can't null a price, so a removed one is saved as 0
export const parsePrice = (price: Cargo["price"]) => {
  if (price == null || price === "") return undefined;
  const value = Number(price);
  return Number.isFinite(value) && value > 0 ? value : undefined;
};

// Prices are always USD — "$1,500"
export const formatPrice = (price: number, locale: string) => `${PRICE_CURRENCY_SYMBOL}${formatNumber(price, locale)}`;

// "20 December 2026" from our own month names: not every browser has Armenian ones
export const formatFullDate = (date: Date, t: TFunction) =>
  t("web.datePicker.date", { day: date.getDate(), month: t("web.datePicker.monthsOf").split(",")[date.getMonth()], year: date.getFullYear() });

export const formatShortDate = (iso: string, locale: string) => {
  const date = new Date(iso);
  try {
    return date.toLocaleDateString(locale, { day: "2-digit", month: "2-digit" });
  } catch {
    return `${date.getDate()}/${date.getMonth() + 1}`;
  }
};

// i18n label for an API truck type; unknown values fall back to the raw API value
export const getTruckTypeLabel = (value: string, t: TFunction) => {
  const option = truckTypes.find((o) => o.value === value);
  return option ? t(option.label) : value;
};

// Route length from metres: "277 km" (one decimal under 10 km)
export const formatRouteDistance = (meters: number, locale: string, t: TFunction) => {
  const km = meters / 1000;
  const value = km < 10 ? Math.round(km * 10) / 10 : Math.round(km);
  return `${formatNumber(value, locale)} ${t("common.km")}`;
};

// Truck drive time from seconds: "4h 1m", "35m", "2d 3h"
export const formatDuration = (seconds: number, t: TFunction) => {
  const totalMinutes = Math.max(1, Math.round(seconds / 60));
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `${days}${t("common.d")} ${hours}${t("common.h")}`;
  if (hours > 0) return `${hours}${t("common.h")} ${minutes}${t("common.m")}`;
  return `${minutes}${t("common.m")}`;
};

// "Gyumri, AM": the server's place name in the app language, else the poster's own text
export const formatPlaceName = (
  place?: {
    address?: string | null;
    settlement?: string | null;
    countryCode?: string | null;
  } | null,
) => {
  if (!place) return "—";
  if (!place.settlement) return place.address || "—";
  return place.countryCode ? `${place.settlement}, ${place.countryCode}` : place.settlement;
};

// When the rest is paid: "Right after unloading" or "After 5 banking days".
// Null when everything is prepaid
export const getPaymentDue = (payment: PaymentTerms, t: TFunction) => {
  if (payment.prepaymentPercent === 100) return null;
  return payment.bankingDays != null ? t("load.paymentTerms.afterDays", { count: payment.bankingDays }) : t("load.paymentTerms.afterUnloading");
};

// One line for the review step: "$1,500 · Cash · Prepayment 30% · After 5 banking days"
export const getPaymentSummary = (price: string | undefined, payment: PaymentTerms | undefined, locale: string, t: TFunction) => {
  const amount = Number(price?.replace(",", "."));
  return [
    amount > 0 ? formatPrice(amount, locale) : t("load.negotiable"),
    payment && t(PAYMENT_METHOD_LABELS[payment.method]),
    payment?.prepaymentPercent != null && `${t("load.paymentTerms.prepayment")} ${payment.prepaymentPercent}%`,
    payment && getPaymentDue(payment, t),
  ]
    .filter(Boolean)
    .join(" · ");
};
