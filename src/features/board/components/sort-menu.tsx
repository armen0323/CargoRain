"use client";

import { ArrowDownWideNarrow, Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button, Menu } from "@/components/ui";
import { boardSortOptions } from "@/consts";
import { useBoardFiltersStore } from "@/store/board-filters.store";

// Board order (mobile: board/sort-menu.tsx); the server sorts
export function SortMenu() {
  const { t } = useTranslation();
  const sort = useBoardFiltersStore((s) => s.sort);
  const setSort = useBoardFiltersStore((s) => s.setSort);
  const current = boardSortOptions.find((o) => o.value === sort) ?? boardSortOptions[0];

  return (
    <Menu
      align="end"
      label={t("load.sortBy")}
      trigger={(p) => (
        <Button {...p} variant="ghost" size="sm" aria-label={`${t("load.sortBy")}: ${t(current.label)}`}>
          <ArrowDownWideNarrow size={16} aria-hidden />
          <span className="hidden sm:inline">{t(current.label)}</span>
        </Button>
      )}
      items={boardSortOptions.map((o) => ({
        key: o.value,
        label: t(o.label),
        end: o.value === sort ? <Check size={16} aria-hidden /> : undefined,
        onSelect: () => setSort(o.value),
      }))}
    />
  );
}
