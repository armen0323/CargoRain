"use client";

import { Heart } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, Tooltip } from "@/components/ui";
import { useToggleTruckFavorite } from "@/features/truck/hooks/useTruckActions";
import { cn } from "@/helpers/utils/cn";

// The board card's heart. Board items don't say whether a post is a favorite,
// so it starts empty; adding one that is already there still succeeds
export function TruckFavoriteButton({ truckId }: { truckId: string }) {
  const { t } = useTranslation();
  const [isFavorite, setIsFavorite] = useState(false);
  const { mutate, isPending } = useToggleTruckFavorite();
  const label = t(isFavorite ? "load.removeFromFavorites" : "truck.addToFavorites");

  return (
    <Tooltip content={label}>
      <Button
        variant="ghost"
        size="xs"
        isIconOnly
        aria-label={label}
        aria-pressed={isFavorite}
        disabled={isPending}
        onClick={() => mutate({ id: truckId, isFavorite: !isFavorite }, { onSuccess: () => setIsFavorite(!isFavorite) })}
      >
        <Heart size={18} className={cn(isFavorite ? "fill-danger text-danger" : "text-muted")} aria-hidden />
      </Button>
    </Tooltip>
  );
}
