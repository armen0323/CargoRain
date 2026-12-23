"use client";

import { BadgeCheck, Ban, Copy, Hash, MapPin, Wallet, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Avatar, Button, Chip, IconBadge, Surface, TonePill, Tooltip, type IconTone } from "@/components/ui";
import { COMPANY_TYPE_MARKS, formatDocket } from "@/features/favorite-companies/consts";
import { cn } from "@/helpers/utils/cn";
import { useCopyDocket } from "./company-actions-menu";
import { FEATURES } from "@/consts/features";

// A longer description starts folded to three lines
const LONG_DESCRIPTION = 260;

function HeroFact({ icon, tone, label, value, hint, action }: { icon: LucideIcon; tone: IconTone; label: string; value: string; hint?: string; action?: ReactNode }) {
  return (
    <Surface padding="none" className="flex min-w-0 items-center gap-2.5 rounded-2xl px-3 py-2.5 shadow-none! tall:gap-3.5 tall:px-4 tall:py-3.5" title={hint}>
      <IconBadge icon={icon} tone={tone} />
      <div className="flex min-w-0 flex-1 flex-col">
        <dt className="order-last text-xs text-muted">{label}</dt>
        <dd className="text-base font-bold text-foreground tabular-nums tall:text-lg">{value}</dd>
      </div>
      {action}
    </Surface>
  );
}

function Description({ text }: { text: string }) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const isLong = text.length > LONG_DESCRIPTION;
  return (
    <div className="flex max-w-(--reading-max-width) flex-col items-start gap-1">
      <p className={cn("text-sm wrap-break-word whitespace-pre-line text-foreground", isLong && !isOpen && "line-clamp-3")}>{text}</p>
      {isLong && (
        <Button variant="ghost-accent" size="xs" className="-ml-3" aria-expanded={isOpen} onClick={() => setIsOpen((v) => !v)}>
          {t(isOpen ? "web.companyPage.readLess" : "web.companyPage.readMore")}
        </Button>
      )}
    </div>
  );
}

// From which width the facts stand beside the name: two need more room than one
const BESIDE = {
  one: { row: "@xl:flex-row @xl:items-center @xl:gap-5", facts: "@xl:auto-cols-auto" },
  two: { row: "@min-[45rem]:flex-row @min-[45rem]:items-center @min-[45rem]:gap-5", facts: "@min-[45rem]:auto-cols-auto @min-[45rem]:gap-3" },
};

interface CompanyHeroProps {
  name: string;
  place?: string;
  // None for the platform's own loads
  profile?: CompanyProfile;
}

// Who the company is, on the accent's tint: name (the page's h1), kind, place, docket and when it pays
export function CompanyHero({ name, place, profile }: CompanyHeroProps) {
  const { t } = useTranslation();
  const copyDocket = useCopyDocket(profile?.docket);
  const mark = profile && COMPANY_TYPE_MARKS[profile.companyType];
  const { docket, paymentTimeType, companyDescription } = profile ?? {};
  const paymentType = FEATURES.companyPaymentTerms ? profile?.paymentType : undefined;
  const hasTerm = paymentType === "debt" && paymentTimeType != null;
  const hasFacts = !!paymentType || docket != null;
  const beside = paymentType && docket != null ? BESIDE.two : BESIDE.one;
  return (
    <Surface variant="tint" padding="none" className="@container">
      <div className="flex flex-col gap-3.5 p-4 tall:gap-5 tall:p-6">
        <div className={cn("flex flex-col gap-3.5", beside.row)}>
          <div className="flex min-w-0 flex-1 items-center gap-3.5 md:gap-5">
            <Avatar name={name} size="hero" shape="square" color="solid" />
            <div className="flex min-w-0 flex-col gap-1.5 tall:gap-2">
              <h1 className="flex min-w-0 items-center gap-2 text-xl font-bold text-foreground md:text-2xl">
                <span className="min-w-0 wrap-break-word">{name}</span>
                {profile?.userIsActive && (
                  <Tooltip content={t("account.verified")} className="flex shrink-0">
                    <BadgeCheck size={20} className="text-accent-strong" aria-label={t("account.verified")} />
                  </Tooltip>
                )}
              </h1>
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
                {mark && (
                  <TonePill tone={mark.tone} icon={mark.icon}>
                    {t(`auth.companyTypes.${profile.companyType}.title`)}
                  </TonePill>
                )}
                {profile?.isBlock && (
                  <Chip variant="soft" color="danger">
                    <Ban size={14} aria-hidden /> {t("company.blockedChip")}
                  </Chip>
                )}
                {place && (
                  <span className="flex min-w-0 items-center gap-1.5 text-sm text-muted">
                    <MapPin size={16} className="shrink-0" aria-hidden />
                    <span className="wrap-break-word">{place}</span>
                  </span>
                )}
              </div>
            </div>
          </div>
          {hasFacts && (
            <dl className={cn("grid shrink-0 grid-cols-1 gap-2 @md:auto-cols-fr @md:grid-flow-col @md:grid-cols-none", beside.facts)}>
              {paymentType && (
                <HeroFact
                  icon={Wallet}
                  tone="green"
                  label={t(hasTerm ? "company.daysToPay" : "company.paymentType")}
                  value={hasTerm ? t("web.companyPage.payDays", { count: paymentTimeType }) : t(paymentType === "cash" ? "company.paymentCash" : "company.paymentDebt")}
                  hint={hasTerm ? `${paymentTimeType} ${t("company.daysAfterDelivery")}` : undefined}
                />
              )}
              {docket != null && (
                <HeroFact
                  icon={Hash}
                  tone="indigo"
                  label={t("web.favoriteCompanies.docket")}
                  value={formatDocket(docket)}
                  action={
                    <Tooltip content={t("company.copyDocket")} className="shrink-0">
                      <Button variant="quiet" size="sm" isIconOnly aria-label={t("company.copyDocket")} onClick={copyDocket}>
                        <Copy size={16} className="text-accent-strong" aria-hidden />
                      </Button>
                    </Tooltip>
                  }
                />
              )}
            </dl>
          )}
        </div>
        {companyDescription?.trim() && <Description text={companyDescription.trim()} />}
      </div>
    </Surface>
  );
}
