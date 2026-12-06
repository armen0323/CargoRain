"use client";

import { Heart } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { LoadCard, LoadCardSkeleton } from "@/components/cargo";
import { Button, EmptyState, ErrorState, InfiniteLoader, Tooltip } from "@/components/ui";
import { boardGrid } from "@/features/board/components/cargo-board";
import useFavoriteCargos from "@/features/favorites/hooks/useFavoriteCargos";
import useRemoveFavorite from "@/features/favorites/hooks/useRemoveFavorite";
import { getApiErrorMessage } from "@/helpers/utils/api-error";

// A filled heart that takes the item out of favorites (cards' `trailing` slot)
export function RemoveFavoriteButton({ onClick }: { onClick: () => void }) {
  const { t } = useTranslation();
  return (
    <Tooltip content={t("load.removeFromFavorites")}>
      <Button variant="ghost" size="xs" isIconOnly aria-label={t("load.removeFromFavorites")} onClick={onClick}>
        <Heart size={18} className="fill-danger text-danger" aria-hidden />
      </Button>
    </Tooltip>
  );
}

// Favorite loads: Board cards from GET /cargo/favorites
// (mobile: features/favorites/components/favorite-loads-list.tsx)
export function FavoriteLoads() {
  const { t } = useTranslation();
  const { data, error, isPending, isError, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useFavoriteCargos();
  const { mutate: removeFavorite } = useRemoveFavorite();
  // Deduped: a removal shifts later pages, so the next page can repeat a load
  const cargos = useMemo(() => {
    const seen = new Set<string>();
    return (data?.pages.flatMap((page) => page.data) ?? []).filter((cargo) => (seen.has(cargo.id) ? false : (seen.add(cargo.id), true)));
  }, [data]);

  if (isPending) {
    return (
      <div className={boardGrid} aria-busy>
        {Array.from({ length: 6 }, (_, i) => (
          <LoadCardSkeleton key={i} />
        ))}
      </div>
    );
  }
  if (isError) return <ErrorState title={t("load.favoritesLoadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />;
  if (!cargos.length) return <EmptyState title={t("load.noFavoritesTitle")} description={t("web.noFavoriteLoadsDesc")} />;
  return (
    <div className={boardGrid}>
      {cargos.map((cargo) => (
        <LoadCard key={cargo.id} cargo={cargo} showCompanyName trailing={<RemoveFavoriteButton onClick={() => removeFavorite(cargo.id)} />} />
      ))}
      <InfiniteLoader hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} />
    </div>
  );
}
