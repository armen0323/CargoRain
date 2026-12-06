"use client";

import { HeartOff } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { CompanyList, CompanyRow, CompanyRowSkeleton } from "@/components/cargo";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { Button, EmptyState, ErrorState, InfiniteLoader, Tooltip } from "@/components/ui";
import useFavoriteCompanies from "@/features/favorite-companies/hooks/useFavoriteCompanies";
import useRemoveFavoriteCompany from "@/features/favorite-companies/hooks/useRemoveFavoriteCompany";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { useAuthStore } from "@/store/auth.store";

// One mark = a company in one person's list; a company in two lists comes twice
const markKey = (company: FavoriteCompany) => `${company.id}:${company.addedBy?.memberId ?? "business"}`;

// Mobile: app/(activity)/favorite-companies.tsx. Each person has their own
// list; the business account and admins see every list of the company.
export default function FavoriteCompaniesPage() {
  const { t } = useTranslation();
  const account = useAuthStore((s) => s.user?.account);
  // null = the business account, else the signed-in member's id
  const myMemberId = account && account.role !== "business" ? account.id : null;
  const { data, error, isPending, isError, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useFavoriteCompanies();
  const { mutate: removeFavorite } = useRemoveFavoriteCompany();

  const companies = useMemo(() => {
    const seen = new Set<string>();
    return (data?.pages.flatMap((page) => page.data) ?? []).filter((company) => {
      const key = markKey(company);
      return seen.has(key) ? false : (seen.add(key), true);
    });
  }, [data]);

  const isOwn = (company: FavoriteCompany) => (company.addedBy?.memberId ?? null) === myMemberId;
  // The caller's own list needs no `addedBy`; a teammate's list names it
  const remove = (company: FavoriteCompany) => {
    const memberId = company.addedBy?.memberId ?? null;
    removeFavorite({ id: company.id, memberId, addedBy: isOwn(company) ? undefined : (memberId ?? "business") });
  };

  return (
    <PageContainer>
      <PageHeader title={t("tabs.favoriteCompanies")} />
      {isPending ? (
        <CompanyList aria-busy>
          {Array.from({ length: 5 }, (_, i) => (
            <CompanyRowSkeleton key={i} />
          ))}
        </CompanyList>
      ) : isError ? (
        <ErrorState title={t("company.favoritesLoadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />
      ) : !companies.length ? (
        <EmptyState title={t("company.noFavoritesTitle")} description={t("web.noFavoriteCompaniesDesc")} />
      ) : (
        <div className="flex flex-col gap-4">
          <CompanyList>
            {companies.map((company) => (
              <CompanyRow
                key={markKey(company)}
                name={company.companyName}
                href={`/company/${encodeURIComponent(company.id)}?${new URLSearchParams({ name: company.companyName })}`}
                subtitle={company.companyType && t(`auth.companyTypes.${company.companyType}.title`)}
                meta={!isOwn(company) && company.addedBy ? t("company.addedBy", { name: company.addedBy.fullName }) : undefined}
                actions={
                  <Tooltip content={t("company.removeFromFavorites")}>
                    <Button variant="ghost" size="xs" isIconOnly aria-label={`${t("company.removeFromFavorites")}: ${company.companyName}`} onClick={() => remove(company)}>
                      <HeartOff size={16} aria-hidden />
                    </Button>
                  </Tooltip>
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
