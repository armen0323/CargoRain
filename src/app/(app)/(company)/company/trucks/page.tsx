"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { LoadCardSkeleton, TruckCard } from "@/components/cargo";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { EmptyState, ErrorState, InfiniteLoader } from "@/components/ui";
import { boardGrid } from "@/features/board/components/cargo-board";
import { useCompanyActiveTrucks } from "@/features/company/hooks/useCompanyProfile";
import { getApiErrorMessage } from "@/helpers/utils/api-error";

// All of a company's active truck posts (web only: the mobile app has no such screen yet).
export default function CompanyTrucksPage() {
  const { t } = useTranslation();
  const id = useSearchParams().get("id") ?? "";
  const { data, error, isPending, isError, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useCompanyActiveTrucks(id);
  // Pages can overlap when trucks are posted meanwhile
  const trucks = useMemo(() => {
    const seen = new Set<string>();
    return (data?.pages.flatMap((page) => page.data) ?? []).filter((truck) => (seen.has(truck.id) ? false : (seen.add(truck.id), true)));
  }, [data]);

  return (
    <PageContainer>
      <PageHeader title={t("company.activeTrucks")} back={{ href: `/company/${id}`, label: t("company.title") }} />
      {isPending ? (
        <div className={boardGrid} aria-busy>
          {Array.from({ length: 6 }, (_, i) => (
            <LoadCardSkeleton key={i} />
          ))}
        </div>
      ) : isError && !trucks.length ? (
        <ErrorState title={t("company.loadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />
      ) : !trucks.length ? (
        <EmptyState title={t("company.noActiveTrucks")} />
      ) : (
        <div className={boardGrid}>
          {trucks.map((truck) => (
            <TruckCard key={truck.id} truck={truck} />
          ))}
          <InfiniteLoader hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} />
        </div>
      )}
    </PageContainer>
  );
}
