"use client";

import { Mail, Phone } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Avatar, ButtonLink, Card, Tooltip } from "@/components/ui";
import { getEmailUrl, getPhoneUrl } from "@/helpers/utils/contact-links";
import { trackContactTap } from "@/services/contact-tap.service";

// The people who handle the company's loads, each with their own phone and email
// (mobile: "Dispatchers" in app/(company)/company/[id].tsx)
export function CompanyDispatchers({ dispatchers, companyId }: { dispatchers: CompanyDispatcher[]; companyId: string }) {
  const { t } = useTranslation();
  return (
    <Card padding="none" className="flex flex-col gap-2 border border-border/60 px-5 pt-4 pb-2">
      <h2 className="text-lg font-semibold text-foreground">{t("company.dispatchers")}</h2>
      <ul className="flex flex-col">
        {dispatchers.map(({ id, fullName, phoneNumber, email }) => (
          <li key={id} className="flex items-center gap-3 border-t border-border/60 py-2.5 first:border-t-0">
            <Avatar name={fullName} size="sm" />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm font-semibold wrap-break-word text-foreground">{fullName}</span>
              <span className="text-xs wrap-anywhere text-muted tabular-nums">{phoneNumber || email}</span>
            </div>
            <div className="flex shrink-0 gap-1">
              {phoneNumber && (
                <Tooltip content={t("load.callContact")}>
                  <ButtonLink
                    href={getPhoneUrl(phoneNumber)}
                    variant="quiet"
                    size="sm"
                    isIconOnly
                    aria-label={`${t("load.callContact")}: ${fullName}`}
                    onClick={() => trackContactTap("company", companyId, "phone")}
                  >
                    <Phone size={16} className="text-accent-strong" aria-hidden />
                  </ButtonLink>
                </Tooltip>
              )}
              {email && (
                <Tooltip content={t("web.loadPage.writeEmail")}>
                  <ButtonLink
                    href={getEmailUrl(email)}
                    variant="quiet"
                    size="sm"
                    isIconOnly
                    aria-label={`${t("web.loadPage.writeEmail")}: ${fullName}`}
                    onClick={() => trackContactTap("company", companyId, "email")}
                  >
                    <Mail size={16} className="text-accent-strong" aria-hidden />
                  </ButtonLink>
                </Tooltip>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
