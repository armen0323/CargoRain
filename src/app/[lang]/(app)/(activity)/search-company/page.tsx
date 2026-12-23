"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { CompanyList, CompanyRow, CompanyRowSkeleton } from "@/components/cargo";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { Chip, EmptyState, ErrorState, InfiniteLoader, SearchField } from "@/components/ui";
import { AccountLockedCard } from "@/features/account/components/verification-notice";
import useCompanySearch from "@/features/search-company/hooks/useCompanySearch";
import { getAccountLock } from "@/helpers/utils/account-status";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { cn } from "@/helpers/utils/cn";
import { useAuthStore } from "@/store/auth.store";
import { FEATURES } from "@/consts/features";

// Mobile: app/(activity)/search-company.tsx. Find a company by name or docket
// number and open its profile.
export default function SearchCompanyPage() {
  const { t } = useTranslation();
  // Other companies open up once our team verifies this one
  const isLocked = useAuthStore((s) => !!getAccountLock(s.user));
  if (!isLocked) return <CompanySearch />;
  return (
    <PageContainer>
      <PageHeader title={t("tabs.searchCompany")} />
      <AccountLockedCard description={t("web.searchLockedDesc")} />
    </PageContainer>
  );
}

function CompanySearch() {
  const { t } = useTranslation();
  const [text, setText] = useState("");
  const { data, error, isError, isFetching, isFetchingNextPage, isPlaceholderData, hasNextPage, fetchNextPage, refetch, isRefetching, isDebouncing, hasQuery } =
    useCompanySearch(text);

  const companies = useMemo(() => {
    if (!hasQuery) return [];
    const seen = new Set<string>();
    return (data?.pages.flatMap((page) => page.data) ?? []).filter((company) => (seen.has(company.id) ? false : (seen.add(company.id), true)));
  }, [data, hasQuery]);
  // A new query is on its way (typing, or loading after the pause)
  const isSearching = hasQuery && (isDebouncing || (isFetching && !isFetchingNextPage));

  const renderResults = () => {
    if (!hasQuery) {
      return (
        <div className="flex flex-col items-center gap-2 py-16 text-center">
          <span className="mb-2 flex size-14 items-center justify-center rounded-full bg-accent-soft text-accent-strong">
            <Search size={24} aria-hidden />
          </span>
          <h2 className="text-lg font-medium text-foreground">{t("company.searchHintTitle")}</h2>
          <p className="max-w-(--reading-max-width) text-sm text-muted">{t("company.searchHintDesc")}</p>
        </div>
      );
    }
    if (isError && !companies.length)
      return <ErrorState title={t("company.searchFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />;
    if (!companies.length && (isSearching || !data)) {
      return (
        <CompanyList aria-busy>
          {Array.from({ length: 4 }, (_, i) => (
            <CompanyRowSkeleton key={i} />
          ))}
        </CompanyList>
      );
    }
    if (!companies.length) return <EmptyState title={t("company.searchEmptyTitle")} description={t("company.searchEmptyDesc")} />;
    return (
      <>
        {/* Older results stay visible but dimmed while the new query loads */}
        <CompanyList className={cn("transition-opacity", (isPlaceholderData || isDebouncing) && "opacity-60")} aria-busy={isSearching}>
          {companies.map((company) => (
            <CompanyRow
              key={company.id}
              name={company.companyName}
              href={`/company/${encodeURIComponent(company.id)}?${new URLSearchParams({ name: company.companyName })}`}
              isMuted={company.isBlockedByMe}
              subtitle={[
                t(`auth.companyTypes.${company.companyType}.title`),
                FEATURES.reviews && (company.reviewsCount > 0 ? t("company.reviewsCount", { count: company.reviewsCount }) : t("load.noReviewsYet")),
              ]
                .filter(Boolean)
                .join(" · ")}
              badge={
                company.isBlockedByMe && (
                  <Chip size="sm" variant="soft" color="danger">
                    {t("company.blockedChip")}
                  </Chip>
                )
              }
            />
          ))}
        </CompanyList>
        {!isPlaceholderData && <InfiniteLoader hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} />}
      </>
    );
  };

  return (
    <PageContainer>
      <PageHeader title={t("tabs.searchCompany")} />
      <div className="flex flex-col gap-4">
        <SearchField
          value={text}
          onValueChange={setText}
          autoFocus
          maxLength={100}
          autoComplete="off"
          placeholder={t("company.searchPlaceholder")}
          aria-label={t("tabs.searchCompany")}
        />
        <div aria-live="polite">{renderResults()}</div>
      </div>
    </PageContainer>
  );
}
