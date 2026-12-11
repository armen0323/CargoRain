"use client";

import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { LoadCardSkeleton, PostList, PostRowSkeleton, TruckCard, TruckRow } from "@/components/cargo";
import { EmptyState, ErrorState, InfiniteLoader } from "@/components/ui";
import { TruckFavoriteButton } from "@/features/truck/components/truck-favorite-button";
import useTruckBoard from "@/features/truck/hooks/useTruckBoard";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { toTruckBoardQuery } from "@/helpers/utils/board-filters";
import { useActiveFilterValues, useBoardFilters } from "@/store/board-filters.store";
import { boardCards, boardList } from "./cargo-board";

// Free trucks other companies posted: what customers browse (mobile: board/carrier-board.tsx),
// from GET /truck/board. The truck board's own active saved filter and sort drive the query
export function CarrierBoard() {
  const { t } = useTranslation();
  const activeFilter = useActiveFilterValues("truck");
  const query = useMemo(() => toTruckBoardQuery(activeFilter), [activeFilter]);
  const { sort } = useBoardFilters("truck");
  const { data, error, isPending, isError, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useTruckBoard(query, sort);
  const columns = [t("web.boardColumns.date"), t("load.route"), t("web.boardColumns.truck"), t("web.boardColumns.company"), t("truck.price")] as const;
  const trucks = useMemo(() => data?.pages.flatMap((page) => page.data) ?? [], [data]);

  if (isPending) {
    return (
      <>
        <div className={boardCards} aria-busy>
          {Array.from({ length: 6 }, (_, i) => (
            <LoadCardSkeleton key={i} />
          ))}
        </div>
        <PostList columns={[...columns]} hasTrailing className={boardList} aria-busy>
          {Array.from({ length: 8 }, (_, i) => (
            <PostRowSkeleton key={i} />
          ))}
        </PostList>
      </>
    );
  }
  if (isError && !trucks.length)
    return <ErrorState title={t("truck.boardLoadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />;
  if (!trucks.length) {
    return activeFilter ? (
      <EmptyState title={t("truck.noMatchingTrucksTitle")} description={t("truck.noMatchingTrucksDesc")} />
    ) : (
      <EmptyState title={t("truck.boardEmptyTitle")} description={t("web.trucksEmptyDesc")} />
    );
  }
  return (
    <div className="flex flex-col">
      <div className={boardCards}>
        {trucks.map((truck) => (
          <TruckCard key={truck.id} truck={truck} showCompanyName trailing={<TruckFavoriteButton truckId={truck.id} />} />
        ))}
      </div>
      <PostList columns={[...columns]} hasTrailing className={boardList}>
        {trucks.map((truck) => (
          <TruckRow key={truck.id} truck={truck} showCompanyName trailing={<TruckFavoriteButton truckId={truck.id} />} />
        ))}
      </PostList>
      <InfiniteLoader hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} />
    </div>
  );
}
