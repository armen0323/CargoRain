"use client";

import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui";
import { PAYMENT_METHOD_LABELS } from "@/consts";
import { getPaymentDue } from "@/helpers/utils/cargo-format";
import { DetailRows, type DetailRow } from "@/features/offers/components/offer-parts";

// A load's or truck's payment terms on its page (the price is on the card above).
// Nothing for a post without them
export function PaymentTermsCard({ payment }: { payment?: PaymentTerms | null }) {
  const { t } = useTranslation();
  if (!payment?.method) return null;
  const due = getPaymentDue(payment, t);
  const rows: DetailRow[] = [{ label: t("load.paymentTerms.methodTitle"), value: t(PAYMENT_METHOD_LABELS[payment.method] ?? payment.method) }];
  if (payment.prepaymentPercent != null) rows.push({ label: t("load.paymentTerms.prepayment"), value: `${payment.prepaymentPercent}%` });
  if (due) rows.push({ label: t("load.paymentTerms.whenTitle"), value: due });
  return (
    <Card padding="lg" className="flex flex-col gap-3 border border-border/60">
      <h2 className="text-base font-semibold text-foreground">{t("company.payment")}</h2>
      <DetailRows rows={rows} />
    </Card>
  );
}
