"use client";

import { ArrowUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Chip } from "@/components/ui";
import { useBoardLatest } from "@/features/board/hooks/useBoardLatest";
import { useBoardFiltersStore, type BoardKind } from "@/store/board-filters.store";

// "↑ 3 new loads", pinned over the list under the sticky bar. Pressing it shows the
// list newest first from the top, so the new ones are the first rows
export function NewPostsPill({ board, filters, shownIds }: { board: BoardKind; filters: CargoBoardFilters | TruckBoardFilters; shownIds: string[] }) {
  const { t } = useTranslation();
  const setSort = useBoardFiltersStore((s) => s.setSort);
  const { freshIds, showLatest } = useBoardLatest(board, filters);
  const count = freshIds?.filter((id) => !shownIds.includes(id)).length ?? 0;

  const show = () => {
    setSort(board, "newest");
    showLatest();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div role="status" className="pointer-events-none sticky top-36 z-(--z-sticky) flex h-0 justify-center lg:top-22">
      {count > 0 && (
        <Chip variant="primary" color="accent" onClick={show} className="pointer-events-auto h-9 -translate-y-1/2 shadow-popover">
          <ArrowUp size={14} aria-hidden />
          {t(board === "truck" ? "web.boardPage.newTrucks" : "web.boardPage.newLoads", { count })}
        </Chip>
      )}
    </div>
  );
}
