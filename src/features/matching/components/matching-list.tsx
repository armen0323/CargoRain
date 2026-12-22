"use client";

import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { EmptyState, ErrorState, InfiniteLoader } from "@/components/ui";
import { AUTO_PAGES, boardCards, boardList, BoardSkeleton } from "@/features/board/components/cargo-board";
import { getApiErrorMessage } from "@/helpers/utils/api-error";

interface MatchingListProps<T extends { id: string }> {
  query: UseInfiniteQueryResult<InfiniteData<PaginatedResponse<T>>, ApiError>;
  renderItem: (item: T, layout: "row" | "card") => ReactNode;
  countKey: "matching.trucksFit" | "matching.loadsFit";
  emptyTitle: string;
  emptyDescription: string;
}

// The suggestions for one of my posts, laid out as the Board's rows and cards
export function MatchingList<T extends { id: string }>({ query, renderItem, countKey, emptyTitle, emptyDescription }: MatchingListProps<T>) {
  const { t } = useTranslation();
  const { data, error, isPending, isError, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = query;
  // Deduped: a new post shifts later pages, so the next page can repeat one
  const items = useMemo(() => {
    const seen = new Set<string>();
    return (data?.pages.flatMap((page) => page.data) ?? []).filter((item) => (seen.has(item.id) ? false : (seen.add(item.id), true)));
  }, [data]);

  if (isPending) return <BoardSkeleton />;
  if (isError && !items.length)
    return <ErrorState title={t("matching.loadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />;
  if (!items.length) return <EmptyState title={emptyTitle} description={emptyDescription} />;
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold text-foreground">{t(countKey, { count: data?.pages[0]?.pagination.total ?? items.length })}</h2>
      {(["card", "row"] as const).map((layout) => (
        <div key={layout} className={layout === "card" ? boardCards : boardList}>
          {items.map((item) => (
            <div key={item.id} className="grid min-w-0">
              {renderItem(item, layout)}
            </div>
          ))}
        </div>
      ))}
      <InfiniteLoader hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} auto={(data?.pages.length ?? 0) < AUTO_PAGES} />
    </div>
  );
}
