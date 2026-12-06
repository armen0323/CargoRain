"use client";

import { Unlock } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { CompanyList, CompanyRow, CompanyRowSkeleton } from "@/components/cargo";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { Button, EmptyState, ErrorState, InfiniteLoader } from "@/components/ui";
import useBlockedCompanies from "@/features/blocked-companies/hooks/useBlockedCompanies";
import useUnblockCompany from "@/features/blocked-companies/hooks/useUnblockCompany";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { formatShortDate } from "@/helpers/utils/cargo-format";

// Mobile: app/(activity)/blocked-companies.tsx. One list for the whole company.
// Unblocking is harmless and undoable, so it needs no confirmation.
export default function BlockedCompaniesPage() {
  const { t, i18n } = useTranslation();
  const { data, error, isPending, isError, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useBlockedCompanies();
  const { mutate: unblock, isPending: isUnblocking, variables: unblockingId } = useUnblockCompany();

  // Deduped: an unblock shifts later pages, so the next page can repeat one
  const companies = useMemo(() => {
    const seen = new Set<string>();
    return (data?.pages.flatMap((page) => page.data) ?? []).filter((company) => (seen.has(company.id) ? false : (seen.add(company.id), true)));
  }, [data]);

  return (
    <PageContainer>
      <PageHeader title={t("tabs.blockedCompanies")} description={t("company.blockDescription")} />
      {isPending ? (
        <CompanyList aria-busy>
          {Array.from({ length: 5 }, (_, i) => (
            <CompanyRowSkeleton key={i} />
          ))}
        </CompanyList>
      ) : isError ? (
        <ErrorState title={t("company.blockedLoadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />
      ) : !companies.length ? (
        <EmptyState title={t("company.noBlockedTitle")} description={t("company.noBlockedDesc")} />
      ) : (
        <div className="flex flex-col gap-4">
          <CompanyList>
            {companies.map((company) => (
              <CompanyRow
                key={company.id}
                name={company.companyName}
                href={`/company/${encodeURIComponent(company.id)}?${new URLSearchParams({ name: company.companyName })}`}
                isMuted
                subtitle={t(`auth.companyTypes.${company.companyType}.title`)}
                meta={t("company.blockedOn", { date: formatShortDate(company.blockedAt, i18n.language) })}
                actions={
                  <Button variant="secondary" size="sm" isLoading={isUnblocking && unblockingId === company.id} onClick={() => unblock(company.id)}>
                    <Unlock size={16} aria-hidden /> {t("company.unblock")}
                  </Button>
                }
              />
            ))}
          </CompanyList>
          <InfiniteLoader hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} />
        </div>
      )}
    </PageContainer>
  );
}
