import type { LucideIcon } from "lucide-react";
import { cn } from "@/helpers/utils/cn";
import { IconBadge, type IconTone } from "./icon-badge";

interface IconTileProps {
  icon: LucideIcon;
  tone: IconTone;
  label: string;
  // With a number the tile is wide: the icon, then the number over the label (saved companies by type)
  count?: number;
  isSelected: boolean;
  onClick: () => void;
  className?: string;
}

// One choice as a white tile: a coloured icon over its name, framed in the accent
// when chosen. A row of them sits on a tinted Surface (forum topics)
export function IconTile({ icon, tone, label, count, isSelected, onClick, className }: IconTileProps) {
  const isWide = count != null;
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onClick}
      className={cn(
        "flex min-w-0 items-center rounded-2xl border-2 bg-surface outline-none",
        "transition-[background-color,border-color] duration-(--duration-fast) hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-focus",
        isWide ? "gap-1.5 px-1.5 py-2.5 text-left xl:gap-3.5 xl:p-3" : "flex-col gap-2 px-1 pt-2.5 pb-2.5 text-xs font-medium whitespace-nowrap",
        isSelected ? "border-accent font-semibold text-accent-strong" : "border-transparent text-foreground",
        className,
      )}
    >
      <IconBadge icon={icon} tone={tone} size="lg" className={cn(isWide && "max-xl:size-8 max-xl:rounded-xl")} />
      {isWide ? (
        <span className="flex min-w-0 flex-col">
          <span className="text-xl leading-6 font-bold text-foreground tabular-nums">{count}</span>
          <span className={cn("truncate text-xs xl:text-sm", isSelected ? "font-semibold" : "font-medium text-muted")}>{label}</span>
        </span>
      ) : (
        <span className="max-w-full truncate">{label}</span>
      )}
    </button>
  );
}
