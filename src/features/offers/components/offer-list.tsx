"use client";

import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { EmptyState, ErrorState, InfiniteLoader, Skeleton } from "@/components/ui";
import { AUTO_PAGES } from "@/features/board/components/cargo-board";
import { getApiErrorMessage } from "@/helpers/utils/api-error";

// Offers side by side where there is room; cards in a row share their height
export const offerGrid = "grid grid-cols-1 gap-4 md:grid-cols-2 min-[88rem]:grid-cols-3";

export function OfferListSkeleton() {
  return (
    <div className={offerGrid} aria-busy>
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-72 rounded-3xl" />
      ))}
    </div>
  );
}

interface OfferListProps<T extends MyOffer> {
  query: UseInfiniteQueryResult<InfiniteData<PaginatedResponse<T>>, ApiError>;
  renderOffer: (offer: T) => ReactNode;
  emptyTitle: string;
  emptyDescription: string;
}

// A company's offers on all loads, page by page: the frame both lists share
export function OfferList<T extends MyOffer>({ query, renderOffer, emptyTitle, emptyDescription }: OfferListProps<T>) {
  const { t } = useTranslation();
  const { data, error, isPending, refetch, isRefetching, hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  // Deduped: a new offer shifts later pages, so the next page can repeat one
  const offers = useMemo(() => {
    const seen = new Set<string>();
    return (data?.pages.flatMap((page) => page.data) ?? []).filter((offer) => (seen.has(offer.id) ? false : (seen.add(offer.id), true)));
  }, [data]);

  if (isPending) return <OfferListSkeleton />;
  if (error && !offers.length) return <ErrorState description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />;
  if (!offers.length) return <EmptyState title={emptyTitle} description={emptyDescription} />;
  return (
    <div>
      <ul className={offerGrid}>
        {offers.map((offer) => (
          <li key={offer.id} className="grid min-w-0">
            {renderOffer(offer)}
          </li>
        ))}
      </ul>
      <InfiniteLoader hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} auto={(data?.pages.length ?? 0) < AUTO_PAGES} />
    </div>
  );
}
