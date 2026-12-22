"use client";

import { ArrowDownWideNarrow, Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button, Menu } from "@/components/ui";
import { boardSortOptions } from "@/consts";
import { useBoardFilters, useBoardFiltersStore, type BoardKind } from "@/store/board-filters.store";

// Board order (mobile: board/sort-menu.tsx), one per board; the server sorts
// `isCompact`: the label only where its toolbar (a @container) has room. `outline`: a bordered button beside the list header (Board)
export function SortMenu({ board, variant = "ghost", isCompact }: { board: BoardKind; variant?: "ghost" | "outline"; isCompact?: boolean }) {
  const { t } = useTranslation();
  const { sort } = useBoardFilters(board);
  const setSort = useBoardFiltersStore((s) => s.setSort);
  const current = boardSortOptions.find((o) => o.value === sort) ?? boardSortOptions[0];

  return (
    <Menu
      align="end"
      label={t("load.sortBy")}
      trigger={(p) => (
        <Button {...p} variant={variant} size="sm" aria-label={`${t("load.sortBy")}: ${t(current.label)}`}>
          <ArrowDownWideNarrow size={16} aria-hidden />
          <span className={isCompact ? "hidden @5xl:inline" : "hidden sm:inline"}>{t(current.label)}</span>
        </Button>
      )}
      items={boardSortOptions.map((o) => ({
        key: o.value,
        label: t(o.label),
        end: o.value === sort ? <Check size={16} aria-hidden /> : undefined,
        onSelect: () => setSort(board, o.value),
      }))}
    />
  );
}
