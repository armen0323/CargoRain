"use client";

import { Heart } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Button, ButtonLink, EmptyState, IconBadge, InfiniteLoader } from "@/components/ui";
import { boardCards, boardList } from "@/features/board/components/cargo-board";
import type { FavoriteKind } from "@/features/favorites/hooks/useRemoveFavorites";
import type { FavoriteFacts } from "@/helpers/utils/favorites";

interface FavoritesListProps<T> {
  kind: FavoriteKind;
  // Already filtered and sorted
  posts: { facts: FavoriteFacts; item: T }[];
  // Nothing saved at all, as opposed to nothing under this filter
  isEmpty: boolean;
  renderItem: (item: T, layout: "row" | "card", isActive: boolean) => ReactNode;
  sortMenu: ReactNode;
  onShowAll: () => void;
  onRemove: (ids: string[]) => void;
  loader: { hasNextPage: boolean; isFetchingNextPage: boolean; fetchNextPage: () => void };
}

// The saved posts still on the board, then those that left it (taken, cancelled,
// expired), dimmed, with one button that clears them
export function FavoritesList<T>({ kind, posts, isEmpty, renderItem, sortMenu, onShowAll, onRemove, loader }: FavoritesListProps<T>) {
  const { t } = useTranslation();
  const isTrucks = kind === "trucks";

  if (!posts.length && !loader.hasNextPage) {
    return isEmpty ? (
      <EmptyState
        icon={<IconBadge icon={Heart} tone="red" size="xl" />}
        title={t(isTrucks ? "truck.noFavoritesTitle" : "load.noFavoritesTitle")}
        description={t(isTrucks ? "web.noFavoriteTrucksDesc" : "web.noFavoriteLoadsDesc")}
        action={<ButtonLink href={isTrucks ? "/board?view=carrier" : "/board"}>{t("web.favoritesPage.goToBoard")}</ButtonLink>}
      />
    ) : (
      <EmptyState
        icon={<IconBadge icon={Heart} tone="red" size="xl" />}
        title={t("web.favoritesPage.emptyFilterTitle")}
        action={
          <Button variant="secondary" onClick={onShowAll}>
            {t("web.shipmentsPage.showAll")}
          </Button>
        }
      />
    );
  }

  const active = posts.filter((post) => post.facts.isActive);
  const inactive = posts.filter((post) => !post.facts.isActive);
  const list = (part: typeof posts) => (
    <>
      <div className={boardCards}>
        {part.map(({ facts, item }) => (
          <div key={facts.id} className="contents">
            {renderItem(item, "card", facts.isActive)}
          </div>
        ))}
      </div>
      <div className={boardList}>
        {part.map(({ facts, item }) => (
          <div key={facts.id}>{renderItem(item, "row", facts.isActive)}</div>
        ))}
      </div>
    </>
  );
  const heading = (title: string, count: number, end: ReactNode) => (
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-3">
      <h2 className="min-w-0 truncate text-lg font-semibold text-foreground">
        {title} <span className="font-normal text-muted tabular-nums">{count}</span>
      </h2>
      {end}
    </div>
  );

  return (
    <div className="flex flex-col gap-6">
      {active.length > 0 && (
        <section className="flex flex-col gap-3">
          {heading(t(isTrucks ? "web.favoritesPage.activeTrucks" : "web.favoritesPage.activeLoads"), active.length, sortMenu)}
          {list(active)}
        </section>
      )}
      {inactive.length > 0 && (
        <section className="flex flex-col gap-3">
          {heading(
            t("web.favoritesPage.inactive"),
            inactive.length,
            <Button variant="ghost-accent" size="sm" onClick={() => onRemove(inactive.map((post) => post.facts.id))}>
              {t("web.favoritesPage.clearInactive")}
            </Button>,
          )}
          {list(inactive)}
        </section>
      )}
      <InfiniteLoader {...loader} auto={false} />
    </div>
  );
}
