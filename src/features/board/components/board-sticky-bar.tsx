"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { RevealToolbar } from "@/components/layout/app-shell";
import { Button, Chip } from "@/components/ui";
import type { BoardKind } from "@/store/board-filters.store";
import { AddPostButton } from "./add-post-button";
import { useSearchSummary } from "./board-search";
import { SortMenu } from "./sort-menu";

interface BoardStickyBarProps {
  board: BoardKind;
  isShown: boolean;
  tabs?: ReactNode;
  onOpenRoute: () => void;
  onOpenFilters: () => void;
}

// The Board's search in one line, once the block itself has scrolled away: what is
// being searched (opens the route fields), Filters, the order and Add. The bar's own
// width decides what fits; phones keep the route and Filters
export function BoardStickyBar({ board, isShown, tabs, onOpenRoute, onOpenFilters }: BoardStickyBarProps) {
  const { t } = useTranslation();
  const { route, day, filterCount, filtersLabel } = useSearchSummary(board);
  return (
    <RevealToolbar isShown={isShown} label={t("common.filters")}>
      <div className="flex items-center gap-2">
        {tabs && <div className="hidden shrink-0 @4xl:block">{tabs}</div>}
        <Button variant="tertiary" size="sm" onClick={onOpenRoute} className="min-w-0 flex-1 shrink justify-start">
          <Search size={16} className="shrink-0" aria-hidden />
          <span className="truncate">
            {route}
            {day && <span className="font-normal text-muted"> · {day}</span>}
          </span>
        </Button>
        <Button variant="ghost" size="sm" onClick={onOpenFilters} aria-label={filtersLabel}>
          <SlidersHorizontal size={16} aria-hidden />
          <span className="hidden @2xl:inline">{t("common.filters")}</span>
          {filterCount > 0 && (
            <Chip size="sm" color="accent" variant="primary">
              {filterCount}
            </Chip>
          )}
        </Button>
        <div className="hidden shrink-0 items-center gap-2 @2xl:flex">
          <SortMenu board={board} isCompact />
          <AddPostButton size="sm" />
        </div>
      </div>
    </RevealToolbar>
  );
}
