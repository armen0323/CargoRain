import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";
import { IconBadge, type IconTone } from "./icon-badge";
import { Skeleton } from "./skeleton";
import Link from "@/i18next/navigation";

export interface StatStripItem {
  key: string;
  icon: LucideIcon;
  tone: IconTone;
  label: string;
  value: ReactNode;
  isLoading?: boolean;
  // Where the number comes from; without it the cell is plain text
  href?: string;
}

// Two to four numbers along the foot of a card, divided by hairlines: one row from sm up, two by two on a phone
export function StatStrip({ items, className }: { items: StatStripItem[]; className?: string }) {
  return (
    <ul className={cn("grid grid-cols-2 gap-px overflow-hidden border-t border-border bg-border sm:auto-cols-fr sm:grid-flow-col sm:grid-cols-none", className)}>
      {items.map(({ key, icon, tone, label, value, isLoading, href }) => {
        const classes = "flex h-full min-w-0 items-center gap-2.5 bg-surface px-3.5 py-3.5 sm:py-4.5 xl:gap-3.5 xl:px-5";
        const content = (
          <>
            <IconBadge icon={icon} tone={tone} size="lg" className="max-xl:size-9 max-xl:rounded-xl max-[22.5rem]:hidden" />
            <span className="flex min-w-0 flex-col">
              {isLoading ? <Skeleton className="my-1 h-6 w-8" /> : <span className="text-2xl leading-8 font-bold text-foreground tabular-nums">{value}</span>}
              <span className="text-sm text-muted wrap-break-word">{label}</span>
            </span>
          </>
        );
        return (
          <li key={key} className="min-w-0 max-sm:last:odd:col-span-2">
            {href ? (
              <Link
                href={href}
                className={cn(
                  classes,
                  "transition-colors duration-(--duration-fast) outline-none hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset",
                )}
              >
                {content}
              </Link>
            ) : (
              <span className={classes}>{content}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
