"use client";

import { Mail, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BottomActionBar } from "@/components/layout/app-shell";
import { ButtonLink, Card } from "@/components/ui";
import { cn } from "@/helpers/utils/cn";
import { getEmailUrl, getPhoneUrl, getViberUrl, getWhatsAppUrl } from "@/helpers/utils/contact-links";
import { trackContactTap, type ContactChannel } from "@/services/contact-tap.service";

export interface CompanyContact {
  channel: ContactChannel;
  value: string;
  url: string;
}

interface ContactValues {
  phone?: string | null;
  email?: string | null;
  whatsApp?: string | null;
  viber?: string | null;
}

// The first one is the page's main action: call, or write when there is no phone
export const getCompanyContacts = ({ phone, email, whatsApp, viber }: ContactValues): CompanyContact[] => {
  const messengers: CompanyContact[] = [
    ...(whatsApp ? [{ channel: "whatsapp" as const, value: whatsApp, url: getWhatsAppUrl(whatsApp) }] : []),
    ...(viber ? [{ channel: "viber" as const, value: viber, url: getViberUrl(viber) }] : []),
  ];
  const mail: CompanyContact[] = email ? [{ channel: "email", value: email, url: getEmailUrl(email) }] : [];
  return phone ? [{ channel: "phone", value: phone, url: getPhoneUrl(phone) }, ...messengers, ...mail] : [...mail, ...messengers];
};

const LOOKS: Record<ContactChannel, { icon: LucideIcon; label: string; action: string; tint?: string }> = {
  phone: { icon: Phone, label: "account.phoneNumber", action: "load.callContact" },
  email: { icon: Mail, label: "auth.email", action: "web.loadPage.writeEmail" },
  whatsapp: { icon: MessageCircle, label: "account.whatsapp", action: "account.whatsapp", tint: "text-whatsapp" },
  viber: { icon: MessageCircle, label: "account.viber", action: "account.viber", tint: "text-viber" },
};

interface ContactsProps {
  // Never empty
  contacts: CompanyContact[];
  companyId: string;
  className?: string;
}

function ContactLink({
  contact,
  companyId,
  look,
  className,
}: {
  contact: CompanyContact;
  companyId: string;
  look: "main" | "compact" | "soft" | "surface" | "primary";
  className?: string;
}) {
  const { t } = useTranslation();
  const { icon: Icon, action, tint } = LOOKS[contact.channel];
  const isMain = look === "main" || look === "compact";
  return (
    <ButtonLink
      href={contact.url}
      variant={look === "primary" ? "primary" : isMain ? "on-accent" : look === "soft" ? "on-accent-soft" : "surface"}
      size={look === "main" ? "lg" : look === "compact" || look === "primary" ? "md" : "sm"}
      className={className}
      onClick={() => trackContactTap("company", companyId, contact.channel)}
      {...(contact.channel === "whatsapp" && { target: "_blank", rel: "noopener noreferrer" })}
    >
      <Icon size={look === "main" ? 20 : 18} className={look === "surface" ? tint : undefined} aria-hidden /> {t(action)}
    </ButtonLink>
  );
}

// Every way to reach the company, on the accent: the page's main action. From md to xl it lies across the page
export function CompanyContactCard({ contacts, companyId, isRow, className }: ContactsProps & { isRow?: boolean }) {
  const { t } = useTranslation();
  const [main, ...others] = contacts;
  const { icon: Icon, label } = LOOKS[main.channel];
  return (
    <Card variant="accent" padding="lg" className={cn("flex gap-3.5", isRow ? "flex-wrap items-center" : "flex-col", className)}>
      <div className={cn("flex min-w-0 items-center justify-between gap-3", isRow && "flex-1 flex-row-reverse justify-end")}>
        <div className="flex min-w-0 flex-col">
          <h2 className="text-sm">{t(label)}</h2>
          <span className={cn("font-bold wrap-break-word tabular-nums", main.value.length > 18 ? "text-base tall:text-lg" : "text-lg")}>{main.value}</span>
        </div>
        <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent-foreground/15">
          <Icon size={20} />
        </span>
      </div>
      <ContactLink contact={main} companyId={companyId} look="main" className={isRow ? undefined : "w-full"} />
      {others.length > 0 && (
        <div className={cn("flex flex-wrap gap-2", isRow && "w-full")}>
          {others.map((contact) => (
            <ContactLink key={contact.channel} contact={contact} companyId={companyId} look="soft" className="flex-auto" />
          ))}
        </div>
      )}
    </Card>
  );
}

// Phones: the main contact stays in reach at the bottom, the others go under the company
export function CompanyContactBar({ contacts, companyId, name }: ContactsProps & { name: string }) {
  const [main] = contacts;
  return (
    <BottomActionBar variant="accent">
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="line-clamp-2 text-base leading-snug font-bold max-[23.4rem]:text-sm">{name}</span>
        <span className="text-xs wrap-anywhere tabular-nums">{main.value}</span>
      </div>
      <ContactLink contact={main} companyId={companyId} look="compact" />
    </BottomActionBar>
  );
}

// The same main contact as a plain button, on a page that isn't about the contacts
export function CompanyContactButton({ contacts, companyId, className }: ContactsProps) {
  return <ContactLink contact={contacts[0]} companyId={companyId} look="primary" className={className} />;
}

export function CompanyOtherContacts({ contacts, companyId, className }: ContactsProps) {
  const others = contacts.slice(1);
  if (!others.length) return null;
  return (
    <div className={cn("flex flex-wrap gap-2.5", className)}>
      {others.map((contact) => (
        <ContactLink key={contact.channel} contact={contact} companyId={companyId} look="surface" className="flex-auto" />
      ))}
    </div>
  );
}
