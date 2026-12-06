"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FilterChip } from "@/components/cargo";
import { ConfirmDialog } from "@/components/ui";
import { getFilterLabel } from "@/helpers/utils/board-filters";
import { useBoardFiltersStore } from "@/store/board-filters.store";

// Saved Board filters as chips: pick one to filter the list, "All loads" to clear
// (mobile: board/saved-filters-bar.tsx). The active chip can be edited or removed.
export function SavedFiltersBar({ onEdit }: { onEdit: (filterId: string) => void }) {
  const { t } = useTranslation();
  const { savedFilters, activeFilterId, setActiveFilter, removeFilter } = useBoardFiltersStore();
  const [removingId, setRemovingId] = useState<string | null>(null);

  if (!savedFilters.length) return null;

  return (
    <>
      <div role="toolbar" aria-label={t("common.filters")} className="-mx-1 flex gap-2 overflow-x-auto px-1 py-0.5">
        <FilterChip label={t("load.allLoads")} isActive={activeFilterId === null} onSelect={() => setActiveFilter(null)} />
        {savedFilters.map((filter) => (
          <FilterChip
            key={filter.id}
            label={getFilterLabel(filter.values, t)}
            isActive={filter.id === activeFilterId}
            onSelect={() => setActiveFilter(filter.id)}
            onEdit={() => onEdit(filter.id)}
            onRemove={() => setRemovingId(filter.id)}
            editLabel={t("load.editFilter")}
            removeLabel={t("common.remove")}
          />
        ))}
      </div>
      <ConfirmDialog
        isOpen={removingId !== null}
        onOpenChange={(open) => !open && setRemovingId(null)}
        title={t("load.removeFilterTitle")}
        description={t("load.removeFilterDesc")}
        confirmLabel={t("common.remove")}
        isDestructive
        onConfirm={() => {
          if (removingId) removeFilter(removingId);
          setRemovingId(null);
        }}
      />
    </>
  );
}
