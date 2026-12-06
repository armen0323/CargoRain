"use client";

import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { LoadCardSkeleton, TruckCard } from "@/components/cargo";
import { EmptyState, ErrorState, InfiniteLoader } from "@/components/ui";
import { boardGrid } from "@/features/board/components/cargo-board";
import { RemoveFavoriteButton } from "@/features/favorites/components/favorite-loads";
import useFavoriteTrucks, { useRemoveFavoriteTruck } from "@/features/favorites/hooks/useFavoriteTrucks";
import { getApiErrorMessage } from "@/helpers/utils/api-error";

// Favorite trucks (customer and combo companies), from GET /truck/favorites
export function FavoriteTrucks() {
  const { t } = useTranslation();
  const { data, error, isPending, isError, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useFavoriteTrucks();
  const trucks = useMemo(() => data?.pages.flatMap((page) => page.data) ?? [], [data]);
  const { mutate: removeFavorite } = useRemoveFavoriteTruck();

  if (isPending) {
    return (
      <div className={boardGrid} aria-busy>
        {Array.from({ length: 3 }, (_, i) => (
          <LoadCardSkeleton key={i} />
        ))}
      </div>
    );
  }
  if (isError && !trucks.length)
    return <ErrorState title={t("truck.favoritesLoadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />;
  if (!trucks.length) return <EmptyState title={t("truck.noFavoritesTitle")} description={t("web.noFavoriteTrucksDesc")} />;
  return (
    <div className={boardGrid}>
      {trucks.map((truck) => (
        <TruckCard key={truck.id} truck={truck} showCompanyName trailing={<RemoveFavoriteButton onClick={() => removeFavorite(truck.id)} />} />
      ))}
      <InfiniteLoader hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} />
    </div>
  );
}
