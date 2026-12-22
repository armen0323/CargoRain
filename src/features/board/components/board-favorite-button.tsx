"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FavoriteToggle } from "@/components/cargo";
import { useToggleFavorite } from "@/features/freight/hooks/useCargoDetails";
import { useToggleTruckFavorite } from "@/features/truck/hooks/useTruckActions";
import { isAccountApproved } from "@/helpers/utils/account-status";
import { useAuthStore } from "@/store/auth.store";

// A board post's heart. Board items don't say whether a post is a favorite, so it
// starts empty; adding one that is already there still succeeds. Favorites need an
// approved company (the API answers 403 before that), so others don't see it
export function LoadFavoriteButton({ cargoId }: { cargoId: string }) {
  const { t } = useTranslation();
  const isApproved = useAuthStore((s) => isAccountApproved(s.user));
  const [isFavorite, setIsFavorite] = useState(false);
  const { mutate, isPending } = useToggleFavorite(cargoId);
  if (!isApproved) return null;
  return (
    <FavoriteToggle
      isFavorite={isFavorite}
      isPending={isPending}
      onToggle={() => mutate(!isFavorite, { onSuccess: () => setIsFavorite(!isFavorite) })}
      addLabel={t("company.addToFavorites")}
      removeLabel={t("load.removeFromFavorites")}
    />
  );
}

export function TruckBoardFavoriteButton({ truckId }: { truckId: string }) {
  const { t } = useTranslation();
  const [isFavorite, setIsFavorite] = useState(false);
  const { mutate, isPending } = useToggleTruckFavorite();
  return (
    <FavoriteToggle
      isFavorite={isFavorite}
      isPending={isPending}
      onToggle={() => mutate({ id: truckId, isFavorite: !isFavorite }, { onSuccess: () => setIsFavorite(!isFavorite) })}
      addLabel={t("truck.addToFavorites")}
      removeLabel={t("load.removeFromFavorites")}
    />
  );
}
