"use client";

import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { BoardPostCard, BoardPostCardSkeleton, BoardPostRow, BoardPostRowSkeleton, useLoadPost } from "@/components/cargo";
import { EmptyState, ErrorState, InfiniteLoader } from "@/components/ui";
import useCargoBoard from "@/features/board/hooks/useCargoBoard";
import { useScrollMemory } from "@/helpers/hooks/useListScroll";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { toBoardQuery } from "@/helpers/utils/board-filters";
import { useActiveFilterValues, useBoardFilters } from "@/store/board-filters.store";
import { LoadFavoriteButton } from "./board-favorite-button";
import { NewPostsPill } from "./new-posts-pill";
import { FEATURES } from "@/consts/features";

// Pages loaded on scroll; after them only "Load more" adds more
export const AUTO_PAGES = 3;

export const boardGrid = "grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3";
// The Board itself: cards below xl (as on mobile; at lg the sidebar leaves too little
// width for the columns), one row per post from xl on
// Rows only from 88rem (1408px): on a 1280 or 1366px laptop the sidebar leaves them too little, and the names are cut
export const boardCards = "grid grid-cols-1 gap-3 md:grid-cols-2 min-[88rem]:hidden";
export const boardList = "flex flex-col gap-2.5 max-[88rem]:hidden";

export function BoardSkeleton() {
  return (
    <div aria-busy>
      <div className={boardCards}>
        {Array.from({ length: 6 }, (_, i) => (
          <BoardPostCardSkeleton key={i} />
        ))}
      </div>
      <div className={boardList}>
        {Array.from({ length: 6 }, (_, i) => (
          <BoardPostRowSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

function LoadItem({ cargo, layout }: { cargo: Cargo; layout: "row" | "card" }) {
  const post = useLoadPost(cargo, "board");
  const trailing = FEATURES.boardFavorites && <LoadFavoriteButton cargoId={cargo.id} />;
  return layout === "row" ? <BoardPostRow post={post} trailing={trailing} /> : <BoardPostCard post={post} trailing={trailing} />;
}

// Opened from the list: a load, or its company
const ITEM_PATHS = ["/freight/", "/company/"];

// The load board: what carriers browse to find freight (mobile: board/cargo-board.tsx).
// The active saved filter and the sort drive the query; the server sorts.
// `onTotal`: how many loads match, for the page's header
export function CargoBoard({ onTotal }: { onTotal?: (total: number | undefined) => void }) {
  const { t } = useTranslation();
  const activeFilter = useActiveFilterValues("cargo");
  const query = useMemo(() => toBoardQuery(activeFilter), [activeFilter]);
  const { sort } = useBoardFilters("cargo");
  const { data, error, isPending, isError, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useCargoBoard(query, sort);
  const cargos = useMemo(() => data?.pages.flatMap((page) => page.data) ?? [], [data]);
  const total = data?.pages[0]?.pagination.total;
  useEffect(() => onTotal?.(total), [onTotal, total]);
  useScrollMemory({ key: "board.cargo.scrollY", itemPath: ITEM_PATHS, exceptPath: "/freight/add-freight", isReady: cargos.length > 0 });

  if (isPending) return <BoardSkeleton />;
  if (isError && !cargos.length) {
    return <ErrorState title={t("load.boardLoadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />;
  }
  if (!cargos.length) {
    return (
      <EmptyState title={t(activeFilter ? "load.noMatchingLoadsTitle" : "load.noLoadsTitle")} description={activeFilter ? t("load.noMatchingLoadsDesc") : t("web.noLoadsDesc")} />
    );
  }
  return (
    <div className="flex flex-col">
      {FEATURES.newPostsPill && <NewPostsPill board="cargo" filters={query} shownIds={cargos.map(({ id }) => id)} />}
      <div className={boardCards}>
        {cargos.map((cargo) => (
          <LoadItem key={cargo.id} cargo={cargo} layout="card" />
        ))}
      </div>
      <div className={boardList}>
        {cargos.map((cargo) => (
          <LoadItem key={cargo.id} cargo={cargo} layout="row" />
        ))}
      </div>
      <InfiniteLoader hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} auto={(data?.pages.length ?? 0) < AUTO_PAGES} />
    </div>
  );
}
