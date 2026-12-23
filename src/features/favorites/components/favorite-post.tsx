"use client";

import { useTranslation } from "react-i18next";
import { BoardPostCard, BoardPostRow, CargoStatusChip, FavoriteToggle, TruckStatusChip, useLoadPost, useTruckPost, type BoardPost } from "@/components/cargo";
import { useNow } from "@/helpers/hooks/useNow";
import { daysFrom } from "@/helpers/utils/days";
import type { ReactNode } from "react";

interface ItemProps {
  layout: "row" | "card";
  isActive: boolean;
  onRemove: () => void;
}

// "Saved today / yesterday / 6 days ago"
function useSavedNote(favoritedAt: string) {
  const { t } = useTranslation();
  const now = useNow();
  if (now == null) return " ";
  const days = Math.max(0, -daysFrom(now, favoritedAt));
  if (days === 0) return t("web.favoritesPage.savedToday");
  if (days === 1) return t("web.favoritesPage.savedYesterday");
  return t("web.favoritesPage.savedDaysAgo", { count: days });
}

function FavoriteItem({ post, favoritedAt, statusChip, layout, isActive, onRemove }: ItemProps & { post: BoardPost; favoritedAt: string; statusChip: ReactNode }) {
  const { t } = useTranslation();
  const note = useSavedNote(favoritedAt);
  const Post = layout === "row" ? BoardPostRow : BoardPostCard;
  return (
    <Post
      post={post}
      note={note}
      inactiveStatus={isActive ? undefined : statusChip}
      trailing={<FavoriteToggle isFavorite isMuted={!isActive} onToggle={onRemove} addLabel={t("company.addToFavorites")} removeLabel={t("load.removeFromFavorites")} />}
    />
  );
}

export function FavoriteLoadItem({ cargo, ...props }: ItemProps & { cargo: FavoriteCargo }) {
  return <FavoriteItem {...props} post={useLoadPost(cargo, "favorites")} favoritedAt={cargo.favoritedAt} statusChip={<CargoStatusChip status={cargo.status} />} />;
}

export function FavoriteTruckItem({ truck, ...props }: ItemProps & { truck: FavoriteTruck }) {
  return (
    <FavoriteItem {...props} post={useTruckPost(truck, "favorite-trucks")} favoritedAt={truck.favoritedAt} statusChip={truck.status && <TruckStatusChip status={truck.status} />} />
  );
}
