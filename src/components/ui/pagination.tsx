import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";
import { Button } from "./button";

interface PaginationProps {
  page: number; // 1-based
  pageCount: number;
  onPageChange: (page: number) => void;
  // e.g. "21–40 of 134"; shown on the left
  summary?: ReactNode;
  labels?: { previous: string; next: string };
  className?: string;
}

// 1 … 4 5 6 … 12: first, last, and the current page's neighbours
function pageItems(page: number, count: number): (number | "gap")[] {
  const pages = new Set([1, count, page - 1, page, page + 1].filter((p) => p >= 1 && p <= count));
  const sorted = [...pages].sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? (["gap", p] as const) : [p]));
}

// Web only: the API is paginated; mobile scrolls infinitely, a dashboard pages
export function Pagination({ page, pageCount, onPageChange, summary, labels = { previous: "Previous page", next: "Next page" }, className }: PaginationProps) {
  if (pageCount <= 1 && !summary) return null;
  return (
    <nav aria-label="Pagination" className={cn("flex flex-wrap items-center justify-between gap-3", className)}>
      <p className="text-sm text-muted">{summary}</p>
      {pageCount > 1 && (
        <div className="flex items-center gap-1">
          <Button size="xs" variant="ghost" isIconOnly aria-label={labels.previous} disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
            <ChevronLeft size={16} />
          </Button>
          {pageItems(page, pageCount).map((p, i) =>
            p === "gap" ? (
              <span key={`gap-${i}`} className="w-6 text-center text-sm text-muted">
                …
              </span>
            ) : (
              <Button
                key={p}
                size="xs"
                variant={p === page ? "secondary" : "ghost"}
                aria-current={p === page ? "page" : undefined}
                className="min-w-8 px-2 tabular-nums"
                onClick={() => onPageChange(p)}
              >
                {p}
              </Button>
            ),
          )}
          <Button size="xs" variant="ghost" isIconOnly aria-label={labels.next} disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>
            <ChevronRight size={16} />
          </Button>
        </div>
      )}
    </nav>
  );
}
