"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { LoadCard, LoadCardSkeleton } from "@/components/cargo";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { EmptyState, ErrorState, InfiniteLoader } from "@/components/ui";
import { boardGrid } from "@/features/board/components/cargo-board";
import { useCompanyActiveLoads } from "@/features/company/hooks/useCompanyProfile";
import { getApiErrorMessage } from "@/helpers/utils/api-error";

// Mobile: app/(company)/company/loads.tsx. All of a company's active loads.
export default function CompanyLoadsPage() {
  const { t } = useTranslation();
  const id = useSearchParams().get("id") ?? "";
  const { data, error, isPending, isError, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useCompanyActiveLoads(id);
  // Pages can overlap when loads are posted meanwhile
  const loads = useMemo(() => {
    const seen = new Set<string>();
    return (data?.pages.flatMap((page) => page.data) ?? []).filter((load) => (seen.has(load.id) ? false : (seen.add(load.id), true)));
  }, [data]);

  return (
    <PageContainer>
      <PageHeader title={t("company.activeLoads")} back={{ href: `/company/${id}`, label: t("company.title") }} />
      {isPending ? (
        <div className={boardGrid} aria-busy>
          {Array.from({ length: 6 }, (_, i) => (
            <LoadCardSkeleton key={i} />
          ))}
        </div>
      ) : isError && !loads.length ? (
        <ErrorState title={t("company.loadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />
      ) : !loads.length ? (
        <EmptyState title={t("company.noActiveLoads")} />
      ) : (
        <div className={boardGrid}>
          {loads.map((load) => (
            <LoadCard key={load.id} cargo={load} />
          ))}
          <InfiniteLoader hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} />
        </div>
      )}
    </PageContainer>
  );
}
