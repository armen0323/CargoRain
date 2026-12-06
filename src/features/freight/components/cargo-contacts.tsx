"use client";

import { Mail, MessageCircle, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { getEmailUrl, getPhoneDigits, getPhoneUrl, getViberUrl, getWhatsAppUrl } from "@/helpers/utils/contact-links";

interface ContactRow {
  key: string;
  icon: ReactNode;
  label: string;
  value: string;
  url: string;
}

// The poster's own details come first; the company's are skipped when they're the same
const uniqueBy = (values: (string | null | undefined)[], normalize: (value: string) => string) => {
  const seen = new Set<string>();
  return values.filter((value): value is string => {
    if (!value?.trim()) return false;
    const normalized = normalize(value);
    if (seen.has(normalized)) return false;
    seen.add(normalized);
    return true;
  });
};

// Phone / WhatsApp / Viber / email links of whoever posted a load
// (mobile: features/freight/components/cargo-contacts.tsx)
export function CargoContacts({ company, postedBy }: { company: CargoDetailsCompany; postedBy?: CargoPostedBy | null }) {
  const { t } = useTranslation();
  const phones = uniqueBy([postedBy?.phoneNumber, company.phoneNumber], getPhoneDigits);
  const emails = uniqueBy([postedBy?.email, company.businessEmail], (email) => email.toLowerCase());
  const rows: ContactRow[] = [
    ...phones.map((phone) => ({ key: `phone-${phone}`, icon: <Phone size={18} />, label: t("account.phoneNumber"), value: phone, url: getPhoneUrl(phone) })),
    ...(company.whatsAppNumber
      ? [
          {
            key: "whatsapp",
            icon: <MessageCircle size={18} className="text-whatsapp" />,
            label: t("account.whatsapp"),
            value: company.whatsAppNumber,
            url: getWhatsAppUrl(company.whatsAppNumber),
          },
        ]
      : []),
    ...(company.viberNumber
      ? [{ key: "viber", icon: <MessageCircle size={18} className="text-viber" />, label: t("account.viber"), value: company.viberNumber, url: getViberUrl(company.viberNumber) }]
      : []),
    ...emails.map((email) => ({ key: `email-${email}`, icon: <Mail size={18} />, label: t("auth.email"), value: email, url: getEmailUrl(email) })),
  ];
  if (!rows.length) return null;

  return (
    <ul className="-mx-2 flex flex-col">
      {rows.map((row) => (
        <li key={row.key}>
          <a
            href={row.url}
            target={row.url.startsWith("http") ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-default-soft"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-strong">{row.icon}</span>
            <span className="flex min-w-0 flex-col">
              <span className="text-xs font-medium text-muted">{row.label}</span>
              <span className="truncate text-base text-foreground">{row.value}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
