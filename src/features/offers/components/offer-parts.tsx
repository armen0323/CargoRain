"use client";

import { ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Chip } from "@/components/ui";
import { PAYMENT_METHOD_LABELS } from "@/consts";
import { formatNumber, formatPlaceName, formatPrice, getCargoLocations, getPaymentDue, getTruckTypeLabel, parsePrice } from "@/helpers/utils/cargo-format";
import { fromCalendarDate } from "@/schema/truck.schema";
import Link from "@/i18next/navigation";

// "24 December" from our own month names: not every browser has Armenian ones
export function useDayLabel() {
  const { t } = useTranslation();
  return (date: Date) => `${date.getDate()} ${t("web.datePicker.monthsOf").split(",")[date.getMonth()]}`;
}

export interface DetailRow {
  label: string;
  value: string;
}

// Label on the left, value on the right, one under the other
export function DetailRows({ rows }: { rows: DetailRow[] }) {
  return (
    <dl className="flex flex-col gap-2">
      {rows.map((row) => (
        <div key={row.label} className="flex items-baseline justify-between gap-4 text-sm">
          <dt className="text-muted">{row.label}</dt>
          <dd className="text-right font-semibold text-foreground tabular-nums">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

// What is offered: the price and, when given, the pickup day and how it's paid
export function OfferDetails({ offer }: { offer: MyOffer }) {
  const { t, i18n } = useTranslation();
  const dayLabel = useDayLabel();
  const { payment } = offer;
  const due = payment && getPaymentDue(payment, t);
  const rows: DetailRow[] = [];
  if (offer.pickUpDate) rows.push({ label: t("load.pickUpDate"), value: dayLabel(fromCalendarDate(offer.pickUpDate)) });
  if (payment) {
    rows.push({ label: t("load.paymentTerms.methodTitle"), value: t(PAYMENT_METHOD_LABELS[payment.method] ?? payment.method) });
    if (payment.prepaymentPercent != null) {
      rows.push({
        label: t("load.paymentTerms.prepayment"),
        value: `${payment.prepaymentPercent}% = ${formatPrice((offer.price * payment.prepaymentPercent) / 100, i18n.language)}`,
      });
    }
    if (due) rows.push({ label: t("load.paymentTerms.whenTitle"), value: due });
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="text-2xl font-bold text-accent-strong tabular-nums">{formatPrice(offer.price, i18n.language)}</p>
      {rows.length > 0 && <DetailRows rows={rows} />}
    </div>
  );
}

// The owner's answer to an offer
export function OfferStatusChip({ status }: { status: OfferAnswer }) {
  const { t } = useTranslation();
  return (
    <Chip size="sm" variant="soft" color={status === "accepted" ? "success" : "danger"}>
      {t(`offers.statuses.${status}`)}
    </Chip>
  );
}

// Top of an offer in a list of offers on different loads: which load it is about, with the
// posted price to compare with. Opens the load; a load that is gone has nothing to open
export function OfferLoadRow({ load }: { load: OfferLoad | null }) {
  const { t, i18n } = useTranslation();
  const dayLabel = useDayLabel();
  if (!load) return <p className="rounded-2xl bg-background-secondary px-4 py-3 text-sm text-muted">{t("load.notAvailableTitle")}</p>;
  const locale = i18n.language;
  const { pickUp, delivery } = getCargoLocations(load);
  const price = parsePrice(load.price);
  const facts = [dayLabel(new Date(load.pickUpDate)), getTruckTypeLabel(load.truckType, t), `${formatNumber(load.weight, locale)} ${t("common.kg")}`].join(" · ");
  return (
    <Link
      href={`/freight/${encodeURIComponent(load.id)}`}
      className="group flex items-center gap-3 rounded-2xl bg-background-secondary px-4 py-3 transition-colors duration-(--duration-fast) outline-none hover:bg-default-soft-hover focus-visible:ring-2 focus-visible:ring-focus"
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-base font-semibold wrap-break-word text-foreground group-hover:text-accent-strong">
          {formatPlaceName(pickUp)} → {formatPlaceName(delivery)}
        </span>
        <span className="text-xs text-muted">{facts}</span>
        {price != null && <span className="text-xs text-muted tabular-nums">{t("offers.listingPrice", { price: formatPrice(price, locale) })}</span>}
      </span>
      <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden />
    </Link>
  );
}
