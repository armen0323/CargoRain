import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/helpers/utils/cn";
import { IconBadge, type IconTone } from "./icon-badge";

interface FactTileProps {
  icon: LucideIcon;
  tone: IconTone;
  label: string;
  value: ReactNode;
  // Shorter wording, shown until the tiles are wide enough for the full one
  shortLabel?: string;
  shortValue?: ReactNode;
  // Nothing to show ("Not specified"): the value is muted
  isEmpty?: boolean;
}

// Short and full wording of the same text; only one of them is ever shown
const pick = (full: ReactNode, short?: ReactNode) =>
  short == null ? (
    full
  ) : (
    <>
      <span className="xl:group-data-column/facts:hidden @2xl:hidden @min-[27rem]:group-data-pairs/facts:hidden">{short}</span>
      <span className="hidden xl:group-data-column/facts:inline @2xl:inline @min-[27rem]:group-data-pairs/facts:inline">{full}</span>
    </>
  );

interface FactGridProps {
  children: ReactNode;
  // From xl up: 1 column whatever the width (a tall side column)
  isColumn?: boolean;
  // Never more than 2 in a row (four facts beside a truck's capacity)
  isPairs?: boolean;
  className?: string;
}

// A grid of FactTiles: 1 column on the narrowest phones, then 2, then 3, by the width of the block it sits in
// (not the screen's). Given a height, the rows share it
export function FactGrid({ children, isColumn, isPairs, className }: FactGridProps) {
  return (
    <div data-pairs={isPairs || undefined} data-column={isColumn || undefined} className={cn("group/facts @container flex flex-col", className)}>
      <dl
        className={cn(
          "grid flex-1 grid-cols-1 gap-2 @2xs:grid-cols-2 @xl:gap-3 @5xl:gap-4",
          isPairs ? "@xl:gap-4" : "@xl:grid-cols-3",
          // A long value takes its own row in two columns, so the tile before it does too: no hole beside it
          "@max-xl:has-data-long:*:nth-5:col-span-full",
          isColumn && "xl:grid-cols-1!",
        )}
      >
        {children}
      </dl>
    </div>
  );
}

// Free text (the goods) longer than this takes a whole row in two columns; in three it stops
// at two lines, the rest is in its tooltip
const LONG_VALUE = 20;

// One fact as a card of its own (a load's weight): a coloured icon, then the label over the value
export function FactTile({ icon, tone, label, value, shortLabel, shortValue, isEmpty }: FactTileProps) {
  const isLong = typeof value === "string" && value.length > LONG_VALUE;
  return (
    <div
      data-long={isLong || undefined}
      className={cn(
        "flex min-w-0 items-center gap-2.5 rounded-2xl border border-border/60 bg-surface p-3 max-[23.4rem]:gap-2 max-[23.4rem]:p-2 shadow-surface @xl:gap-3 @5xl:gap-4 @5xl:rounded-3xl @5xl:px-6 @5xl:py-5",
        "@xl:group-data-pairs/facts:rounded-3xl @xl:group-data-pairs/facts:px-4.5",
        isLong && "col-span-full @xl:col-span-1 @min-[27rem]:group-data-pairs/facts:col-span-1",
      )}
    >
      <IconBadge
        icon={icon}
        tone={tone}
        className="@xl:group-data-pairs/facts:size-13 @xl:group-data-pairs/facts:rounded-2xl @xl:group-data-pairs/facts:[&>svg]:size-6 @5xl:size-15 @5xl:rounded-2xl @5xl:[&>svg]:size-7"
      />
      <div className="flex min-w-0 flex-col gap-0.5">
        <dt className="text-xs text-muted @5xl:text-sm">{pick(label, shortLabel)}</dt>
        <dd
          title={isLong ? value : undefined}
          className={cn("text-sm font-semibold wrap-break-word tabular-nums @xl:line-clamp-2 @xl:text-base @5xl:text-xl", isEmpty ? "text-muted" : "text-foreground")}
        >
          {pick(value, shortValue)}
        </dd>
      </div>
    </div>
  );
}
