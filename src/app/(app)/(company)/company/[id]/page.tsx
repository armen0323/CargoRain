"use client";

import { BadgeCheck, Mail, MessageCircle, Phone, Star } from "lucide-react";
import { useParams, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/helpers/utils/cn";
import { LoadCard, LoadCardSkeleton, ReviewCard, TruckCard } from "@/components/cargo";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { Avatar, ButtonLink, Card, CardTitle, ErrorState, NotFoundState, Separator, Skeleton } from "@/components/ui";
import { CompanyActionsMenu } from "@/features/company/components/company-actions-menu";
import { useCompanyProfile } from "@/features/company/hooks/useCompanyProfile";
import { useCargoDetails } from "@/features/freight/hooks/useCargoDetails";
import { getApiErrorMessage, isNotFoundError } from "@/helpers/utils/api-error";
import { PLATFORM_COMPANY_ID } from "@/helpers/utils/cargo-format";
import { getEmailUrl, getPhoneUrl, getViberUrl, getWhatsAppUrl } from "@/helpers/utils/contact-links";
import { trackContactTap } from "@/services/contact-tap.service";

// Loads and reviews shown here; the rest open on their own page
const PREVIEW_COUNT = 3;

function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

// Mobile: app/(company)/company/[id].tsx. `?name=` and `?cargoId=` come from a
// load: a platform load has no profile, so its name and contacts come from there.
export default function CompanyPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const name = params.get("name");
  const cargoId = params.get("cargoId") ?? "";
  const isPlatform = id === PLATFORM_COMPANY_ID;
  const { data: profile, error, isPending, isError, refetch, isRefetching } = useCompanyProfile(isPlatform ? undefined : id);
  // The load (when opened from one) adds the poster's own phone and email
  const { data: cargo } = useCargoDetails(cargoId);
  const loadCompany = cargo?.company;
  const back = { href: cargoId ? `/freight/${cargoId}` : "/board", label: cargoId ? t("load.loadDetails") : t("tabs.board") };

  if (!isPlatform && isError) {
    const isMissing = isNotFoundError(error);
    return (
      <PageContainer>
        <PageHeader title={t("company.title")} back={back} />
        {isMissing ? (
          <NotFoundState
            title={t("company.notFound")}
            description={t("web.notFoundLinkDesc")}
            action={
              <ButtonLink href={back.href} variant="primary">
                {back.label}
              </ButtonLink>
            }
          />
        ) : (
          <ErrorState title={t("company.loadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />
        )}
      </PageContainer>
    );
  }

  if (!isPlatform && isPending) {
    return (
      <PageContainer>
        <PageHeader title={t("company.title")} back={back} />
        {/* The company card, then a section of cards, as loaded */}
        <Card className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between" aria-busy>
          <div className="flex items-center gap-4">
            <Skeleton className="size-16 shrink-0 rounded-full" />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-6 w-44" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-12 w-32 rounded-3xl" />
            <Skeleton className="h-12 w-28 rounded-3xl" />
          </div>
        </Card>
        <section className="flex flex-col gap-3" aria-hidden>
          <Skeleton className="h-7 w-40" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <LoadCardSkeleton />
            <LoadCardSkeleton />
          </div>
        </section>
      </PageContainer>
    );
  }

  const companyName = profile?.companyName ?? loadCompany?.companyName ?? name ?? "";
  const location = [
    profile ? t(`auth.companyTypes.${profile.companyType}.title`) : undefined,
    [profile?.city ?? loadCompany?.city, profile?.country ?? loadCompany?.country].filter(Boolean).join(", "),
  ]
    .filter(Boolean)
    .join(" · ");
  const phone = profile?.phoneNumber || loadCompany?.phoneNumber || cargo?.postedBy?.phoneNumber;
  const whatsApp = profile?.whatssAppNumber || loadCompany?.whatsAppNumber;
  const viber = profile?.viberNumber || loadCompany?.viberNumber;
  const email = profile?.businessEmail || loadCompany?.businessEmail || cargo?.postedBy?.email;
  const rating = profile?.rating;
  const reviews = profile?.reviews ?? [];
  // Left out for a carrier: it posts no loads
  const activeLoads = profile?.activeLoads;
  const activeLoadsCount = profile?.activeLoadsCount ?? activeLoads?.length ?? 0;
  // Left out for a customer: it posts no trucks
  const activeTrucks = profile?.activeTrucks;
  const activeTrucksCount = profile?.activeTrucksCount ?? activeTrucks?.length ?? 0;
  const reviewsCount = rating?.count ?? reviews.length;
  const paymentType = profile?.paymentType;

  const hasAside = !!profile?.companyDescription || !!paymentType;
  return (
    <PageContainer>
      <PageHeader title={companyName || t("company.title")} back={back} actions={<CompanyActionsMenu profile={profile} companyName={companyName} />} />

      <Card className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar name={companyName} size="lg" />
          <div className="flex min-w-0 flex-col gap-1">
            <p className="inline-flex items-center gap-1.5 text-lg font-semibold text-foreground">
              <span className="truncate">{companyName}</span>
              {profile?.userIsActive && <BadgeCheck size={20} className="shrink-0 text-accent-strong" aria-label={t("account.verified")} />}
            </p>
            {location && <p className="text-sm text-muted">{location}</p>}
            {rating && (
              <p className="inline-flex items-center gap-1 text-sm text-muted">
                <Star size={14} className={rating.average != null ? "fill-current text-warning" : "text-muted"} aria-hidden />
                {rating.average != null ? `${rating.average.toFixed(1)} · ${t("company.reviewsCount", { count: rating.count })}` : t("load.noReviewsYet")}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {phone && (
            <ButtonLink href={getPhoneUrl(phone)} onClick={() => trackContactTap("company", id, "phone")}>
              <Phone size={18} aria-hidden /> {t("load.callContact")}
            </ButtonLink>
          )}
          {whatsApp && (
            <ButtonLink href={getWhatsAppUrl(whatsApp)} onClick={() => trackContactTap("company", id, "whatsapp")} target="_blank" rel="noopener noreferrer" variant="secondary">
              <MessageCircle size={18} className="text-whatsapp" aria-hidden /> {t("account.whatsapp")}
            </ButtonLink>
          )}
          {viber && (
            <ButtonLink href={getViberUrl(viber)} onClick={() => trackContactTap("company", id, "viber")} variant="secondary">
              <MessageCircle size={18} className="text-viber" aria-hidden /> {t("account.viber")}
            </ButtonLink>
          )}
          {email && (
            <ButtonLink href={getEmailUrl(email)} onClick={() => trackContactTap("company", id, "email")} variant="secondary">
              <Mail size={18} aria-hidden /> {t("company.emailAction")}
            </ButtonLink>
          )}
        </div>
      </Card>

      {/* The side column only when it has something to show, else the lists use the full width */}
      <div className={cn("grid grid-cols-1 items-start gap-6", hasAside && "lg:grid-cols-[minmax(0,1fr)_22rem]")}>
        <div className="flex min-w-0 flex-col gap-6">
          {activeLoads && (
            <Section
              title={t("company.activeLoads")}
              action={
                activeLoadsCount > PREVIEW_COUNT && (
                  <ButtonLink href={`/company/loads?id=${id}`} variant="ghost" size="sm">
                    {t("company.showAll")}
                  </ButtonLink>
                )
              }
            >
              {activeLoads.length ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {activeLoads.slice(0, PREVIEW_COUNT).map((load) => (
                    <LoadCard key={load.id} cargo={load} />
                  ))}
                </div>
              ) : (
                <Card>
                  <p className="text-sm text-muted">{t("company.noActiveLoads")}</p>
                </Card>
              )}
            </Section>
          )}
          {activeTrucks && (
            <Section
              title={t("company.activeTrucks")}
              action={
                activeTrucksCount > PREVIEW_COUNT && (
                  <ButtonLink href={`/company/trucks?id=${id}`} variant="ghost" size="sm">
                    {t("company.showAll")}
                  </ButtonLink>
                )
              }
            >
              {activeTrucks.length ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {activeTrucks.slice(0, PREVIEW_COUNT).map((truck) => (
                    <TruckCard key={truck.id} truck={truck} />
                  ))}
                </div>
              ) : (
                <Card>
                  <p className="text-sm text-muted">{t("company.noActiveTrucks")}</p>
                </Card>
              )}
            </Section>
          )}
          {profile && (
            <Section
              title={t("company.reviews")}
              action={
                reviewsCount > PREVIEW_COUNT && (
                  <ButtonLink href={`/company/reviews?id=${id}`} variant="ghost" size="sm">
                    {t("company.showAll")}
                  </ButtonLink>
                )
              }
            >
              {reviews.length ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {reviews.slice(0, PREVIEW_COUNT).map((review) => (
                    <ReviewCard key={review.id} review={review} />
                  ))}
                </div>
              ) : (
                <Card>
                  <p className="text-sm text-muted">{t("load.noReviewsYet")}</p>
                </Card>
              )}
            </Section>
          )}
        </div>

        {hasAside && (
          <aside className="flex flex-col gap-6">
            {profile?.companyDescription && (
              <Card className="flex flex-col gap-2">
                <CardTitle as="h2">{t("company.overview")}</CardTitle>
                <p className="text-base whitespace-pre-line text-foreground">{profile.companyDescription}</p>
              </Card>
            )}
            {/* Payment type and days to pay always show together */}
            {paymentType && (
              <Card className="flex flex-col gap-3">
                <CardTitle as="h2">{t("company.payment")}</CardTitle>
                <dl className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-sm text-muted">{t("company.paymentType")}</dt>
                    <dd className="text-sm font-medium text-foreground">{t(paymentType === "cash" ? "company.paymentCash" : "company.paymentDebt")}</dd>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-sm text-muted">{t("company.daysToPay")}</dt>
                    <dd className="text-sm font-medium text-foreground">
                      {paymentType === "debt" && profile?.paymentTimeType != null ? `${profile.paymentTimeType} ${t("company.daysAfterDelivery")}` : t("company.paysAtOnce")}
                    </dd>
                  </div>
                </dl>
              </Card>
            )}
          </aside>
        )}
      </div>
    </PageContainer>
  );
}
