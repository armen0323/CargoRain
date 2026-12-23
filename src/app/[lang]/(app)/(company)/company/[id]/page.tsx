"use client";

import { useParams, useSearchParams } from "next/navigation";
import { useTranslation } from "react-i18next";
import { MoreTile } from "@/components/cargo";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { ShareButton } from "@/components/share-button";
import { ButtonLink, ErrorState, NotFoundState, Skeleton, Surface } from "@/components/ui";
import { CompanyActionsMenu, CompanyFavoriteButton } from "@/features/company/components/company-actions-menu";
import { CompanyContactBar, CompanyContactCard, CompanyOtherContacts, getCompanyContacts } from "@/features/company/components/company-contacts";
import { CompanyDispatchers } from "@/features/company/components/company-dispatchers";
import { CompanyHero } from "@/features/company/components/company-hero";
import { CompanyPosts } from "@/features/company/components/company-posts";
import { CompanyReviewsCard } from "@/features/company/components/company-reviews-card";
import { useCompanyProfile } from "@/features/company/hooks/useCompanyProfile";
import { columns, pageSpacing, SafetyTip } from "@/features/freight/components/details-layout";
import { useCargoDetails } from "@/features/freight/hooks/useCargoDetails";
import { useBack } from "@/helpers/hooks/useBack";
import { getApiErrorMessage, isNotFoundError } from "@/helpers/utils/api-error";
import { COMPANY_BACK_LISTS, isCompanyBackList, PLATFORM_COMPANY_ID } from "@/helpers/utils/cargo-format";
import { useAuthStore } from "@/store/auth.store";
import { FEATURES } from "@/consts/features";

// Mirrors the loaded page
function CompanySkeleton() {
  return (
    <div className={columns} aria-busy>
      <div className="flex min-w-0 flex-col gap-4" aria-hidden>
        <Surface variant="tint" padding="none" className="flex items-center gap-5 p-4 tall:p-6">
          <Skeleton className="size-16 shrink-0 rounded-3xl md:size-18 tall:size-22" />
          <div className="flex flex-col gap-2.5">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-6 w-36" />
          </div>
        </Surface>
        <Skeleton className="h-7 w-40" />
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 sm:auto-rows-fr tall:gap-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="min-h-44 rounded-3xl" />
          ))}
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-4" aria-hidden>
        <Skeleton className="h-40 rounded-3xl max-xl:hidden" />
        <Skeleton className="min-h-72 flex-1 rounded-3xl" />
      </div>
    </div>
  );
}

// Mobile: app/(company)/company/[id].tsx. Who the company is, what it has on the board, what others say about
// it and how to reach it. `?name=` and `?cargoId=` come from a load: a platform load has no profile, so its
// name and contacts come from there. `?from=` names the list it was opened from, for Back when the tab has no history of its own. Phones: one column, the main contact stays at the bottom
export default function CompanyPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const name = params.get("name");
  const cargoId = params.get("cargoId") ?? "";
  const isPlatform = id === PLATFORM_COMPANY_ID;
  const myId = useAuthStore((s) => s.user?.id);
  const { data: profile, error, isPending, isError, refetch, isRefetching } = useCompanyProfile(isPlatform ? undefined : id);
  // The load (when opened from one) adds the poster's own phone and email
  const { data: cargo } = useCargoDetails(cargoId);
  const loadCompany = cargo?.company;
  const from = params.get("from");
  const list = COMPANY_BACK_LISTS[isCompanyBackList(from) ? from : "board"];
  const isFromLoad = !!cargoId && !isCompanyBackList(from);
  const back = useBack(isFromLoad ? { href: `/freight/${cargoId}`, label: t("load.loadDetails") } : { href: list.href, label: t(list.label) });

  if (!isPlatform && isError && !profile) {
    const isMissing = isNotFoundError(error);
    return (
      <PageContainer className={pageSpacing}>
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
      <PageContainer className={pageSpacing}>
        <PageHeader title={t("company.title")} back={back} isTitleInContent />
        <CompanySkeleton />
      </PageContainer>
    );
  }

  const companyName = profile?.companyName || loadCompany?.companyName || name || t("company.title");
  const place = [profile?.city ?? loadCompany?.city, profile?.country ?? loadCompany?.country].filter(Boolean).join(", ");
  const contacts = getCompanyContacts({
    phone: profile?.phoneNumber || loadCompany?.phoneNumber || cargo?.postedBy?.phoneNumber,
    whatsApp: profile?.whatssAppNumber || loadCompany?.whatsAppNumber,
    viber: profile?.viberNumber || loadCompany?.viberNumber,
    email: profile?.businessEmail || loadCompany?.businessEmail || cargo?.postedBy?.email,
  });
  const hasContacts = contacts.length > 0;

  return (
    <PageContainer className={pageSpacing}>
      <PageHeader
        title={companyName}
        back={back}
        isTitleInContent
        actions={
          profile && (
            <>
              <ShareButton kind="company" id={id} title={companyName} />
              <CompanyFavoriteButton profile={profile} />
              <CompanyActionsMenu profile={profile} companyName={companyName} />
            </>
          )
        }
      />
      <div className={columns}>
        <div className="flex min-w-0 flex-col gap-4">
          <CompanyHero name={companyName} place={place} profile={profile} />
          {hasContacts && (
            <>
              <CompanyOtherContacts contacts={contacts} companyId={id} className="md:hidden" />
              <CompanyContactCard contacts={contacts} companyId={id} isRow className="max-md:hidden xl:hidden" />
            </>
          )}
          {profile ? (
            <CompanyPosts profile={profile} companyId={id} className="flex-1" />
          ) : (
            <MoreTile kind="load" href="/board" title={t("web.companyPage.boardLoads")} action={t("web.companyPage.openBoard")} className="flex-1" />
          )}
        </div>

        <aside className="flex min-w-0 flex-col gap-4">
          {hasContacts && <CompanyContactCard contacts={contacts} companyId={id} className="max-xl:hidden" />}
          {!!profile?.dispatchers?.length && <CompanyDispatchers dispatchers={profile.dispatchers} companyId={id} />}
          {FEATURES.reviews && profile && <CompanyReviewsCard profile={profile} companyId={id} className="flex-auto" />}
          {id !== myId && <SafetyTip className={profile ? "hidden tall:flex" : undefined} />}
        </aside>
      </div>
      {hasContacts && <CompanyContactBar contacts={contacts} companyId={id} name={companyName} />}
    </PageContainer>
  );
}
