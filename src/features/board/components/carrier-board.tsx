"use client";

import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { BoardPostCard, BoardPostRow, useTruckPost } from "@/components/cargo";
import { EmptyState, ErrorState, InfiniteLoader } from "@/components/ui";
import useTruckBoard from "@/features/truck/hooks/useTruckBoard";
import { useScrollMemory } from "@/helpers/hooks/useListScroll";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { toTruckBoardQuery } from "@/helpers/utils/board-filters";
import { useActiveFilterValues, useBoardFilters } from "@/store/board-filters.store";
import { TruckBoardFavoriteButton } from "./board-favorite-button";
import { AUTO_PAGES, boardCards, boardList, BoardSkeleton } from "./cargo-board";
import { NewPostsPill } from "./new-posts-pill";
import { FEATURES } from "@/consts/features";

function TruckItem({ truck, layout }: { truck: Truck; layout: "row" | "card" }) {
  const post = useTruckPost(truck, "carriers");
  const trailing = FEATURES.boardFavorites && <TruckBoardFavoriteButton truckId={truck.id} />;
  return layout === "row" ? <BoardPostRow post={post} trailing={trailing} /> : <BoardPostCard post={post} trailing={trailing} />;
}

// Opened from the list: a truck, or its company
const ITEM_PATHS = ["/truck/", "/company/"];

// Free trucks other companies posted: what customers browse (mobile: board/carrier-board.tsx),
// from GET /truck/board. The truck board's own active saved filter and sort drive the query
export function CarrierBoard({ onTotal }: { onTotal?: (total: number | undefined) => void }) {
  const { t } = useTranslation();
  const activeFilter = useActiveFilterValues("truck");
  const query = useMemo(() => toTruckBoardQuery(activeFilter), [activeFilter]);
  const { sort } = useBoardFilters("truck");
  const { data, error, isPending, isError, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useTruckBoard(query, sort);
  const trucks = useMemo(() => data?.pages.flatMap((page) => page.data) ?? [], [data]);
  const total = data?.pages[0]?.pagination.total;
  useEffect(() => onTotal?.(total), [onTotal, total]);
  useScrollMemory({ key: "board.truck.scrollY", itemPath: ITEM_PATHS, exceptPath: "/truck/add-truck", isReady: trucks.length > 0 });

  if (isPending) return <BoardSkeleton />;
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
      {FEATURES.newPostsPill && <NewPostsPill board="truck" filters={query} shownIds={trucks.map(({ id }) => id)} />}
      <div className={boardCards}>
        {trucks.map((truck) => (
          <TruckItem key={truck.id} truck={truck} layout="card" />
        ))}
      </div>
      <div className={boardList}>
        {trucks.map((truck) => (
          <TruckItem key={truck.id} truck={truck} layout="row" />
        ))}
      </div>
      <InfiniteLoader hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} auto={(data?.pages.length ?? 0) < AUTO_PAGES} />
    </div>
  );
}
