"use client";

import { ArrowDownWideNarrow, Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button, Menu } from "@/components/ui";
import type { FavoriteKind } from "@/features/favorites/hooks/useRemoveFavorites";
import { FAVORITE_SORTS, type FavoriteSort } from "@/helpers/utils/favorites";

// The order of the saved list, as the Board's SortMenu. `isCompact`: the icon alone (the sticky bar)
export function FavoritesSortMenu({ kind, value, onChange, isCompact }: { kind: FavoriteKind; value: FavoriteSort; onChange: (sort: FavoriteSort) => void; isCompact?: boolean }) {
  const { t } = useTranslation();
  const label = (sort: FavoriteSort) => t(`web.favoritesPage.sort.${sort === "day" && kind === "trucks" ? "dayTrucks" : sort}`);
  return (
    <Menu
      align="end"
      label={t("load.sortBy")}
      trigger={(p) => (
        <Button {...p} variant={isCompact ? "ghost" : "outline"} size="sm" aria-label={`${t("load.sortBy")}: ${label(value)}`}>
          <ArrowDownWideNarrow size={16} aria-hidden />
          {!isCompact && <span className="hidden sm:inline">{label(value)}</span>}
        </Button>
      )}
      items={FAVORITE_SORTS.map((sort) => ({
        key: sort,
        label: label(sort),
        end: sort === value ? <Check size={16} aria-hidden /> : undefined,
        onSelect: () => onChange(sort),
      }))}
    />
  );
}
