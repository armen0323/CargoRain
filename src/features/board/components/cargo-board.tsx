"use client";

import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { LoadCard, LoadCardSkeleton, LoadRow, PostList, PostRowSkeleton } from "@/components/cargo";
import { EmptyState, ErrorState, InfiniteLoader } from "@/components/ui";
import useCargoBoard from "@/features/board/hooks/useCargoBoard";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { toBoardQuery } from "@/helpers/utils/board-filters";
import { useActiveFilterValues, useBoardFiltersStore } from "@/store/board-filters.store";

export const boardGrid = "grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3";
// The Board itself: cards below xl (as on mobile; at lg the sidebar leaves too little
// width for the columns), one row per post from xl on (PostList)
export const boardCards = "grid grid-cols-1 gap-4 md:grid-cols-2 xl:hidden";
export const boardList = "max-xl:hidden";

// The load board: what carriers browse to find freight (mobile: board/cargo-board.tsx).
// The active saved filter and the sort drive the query; the server sorts.
export function CargoBoard() {
  const { t } = useTranslation();
  const activeFilter = useActiveFilterValues();
  const query = useMemo(() => toBoardQuery(activeFilter), [activeFilter]);
  const sort = useBoardFiltersStore((s) => s.sort);
  const columns = [t("web.boardColumns.date"), t("load.route"), t("web.boardColumns.load"), t("web.boardColumns.company"), t("load.price")] as const;
  const { data, error, isPending, isError, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useCargoBoard(query, sort);
  const cargos = useMemo(() => data?.pages.flatMap((page) => page.data) ?? [], [data]);

  if (isPending) {
    return (
      <>
        <div className={boardCards} aria-busy>
          {Array.from({ length: 6 }, (_, i) => (
            <LoadCardSkeleton key={i} />
          ))}
        </div>
        <PostList columns={[...columns]} className={boardList} aria-busy>
          {Array.from({ length: 8 }, (_, i) => (
            <PostRowSkeleton key={i} />
          ))}
        </PostList>
      </>
    );
  }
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
      <div className={boardCards}>
        {cargos.map((cargo) => (
          <LoadCard key={cargo.id} cargo={cargo} showCompanyName />
        ))}
      </div>
      <PostList columns={[...columns]} className={boardList}>
        {cargos.map((cargo) => (
          <LoadRow key={cargo.id} cargo={cargo} showCompanyName />
        ))}
      </PostList>
      <InfiniteLoader hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} />
    </div>
  );
}
