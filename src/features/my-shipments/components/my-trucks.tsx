"use client";

import { Plus } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { LoadCardSkeleton, TruckCard } from "@/components/cargo";
import { ButtonLink, EmptyState, ErrorState, InfiniteLoader } from "@/components/ui";
import { boardGrid } from "@/features/board/components/cargo-board";
import { TruckActionsMenu } from "@/features/truck/components/truck-actions-menu";
import useMyTrucks from "@/features/truck/hooks/useMyTrucks";
import { getApiErrorMessage } from "@/helpers/utils/api-error";

// The company's posted trucks (carriers, and combo's Trucks tab), from GET /truck/my-trucks
export function MyTrucks() {
  const { t } = useTranslation();
  const { data, error, isPending, isError, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useMyTrucks();
  const trucks = useMemo(() => data?.pages.flatMap((page) => page.data) ?? [], [data]);

  if (isPending) {
    return (
      <div className={boardGrid} aria-busy>
        {Array.from({ length: 3 }, (_, i) => (
          <LoadCardSkeleton key={i} />
        ))}
      </div>
    );
  }
  if (isError && !trucks.length) return <ErrorState title={t("truck.loadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />;
  if (!trucks.length) {
    return (
      <EmptyState
        title={t("truck.emptyTitle")}
        description={t("truck.emptyDesc")}
        action={
          <ButtonLink href="/truck/add-truck" variant="secondary">
            <Plus size={18} aria-hidden /> {t("load.addTruck")}
          </ButtonLink>
        }
      />
    );
  }
  return (
    <div className={boardGrid}>
      {trucks.map((truck) => (
        <TruckCard key={truck.id} truck={truck} showStatus trailing={<TruckActionsMenu truck={truck} />} />
      ))}
      <InfiniteLoader hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} />
    </div>
  );
}
