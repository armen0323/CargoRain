"use client";

import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";
import { Chip } from "./chip";
import { IconBadge, type IconTone } from "./icon-badge";
import { Card } from "./surface";
import { Tooltip } from "./tooltip";

// Marks use theme tokens. Two series are two steps of the accent, told apart by lightness in every
// theme and for every kind of colour vision; status colours only say a state. Text stays in text tokens
const FILLS = { accent: "bg-accent", "accent-soft": "bg-accent/45", success: "bg-success", warning: "bg-warning", danger: "bg-danger", muted: "bg-muted" } as const;
export type ChartFill = keyof typeof FILLS;

// The change against the period before. Green when it went the good way, with an arrow so it isn't colour alone
export function TrendChip({ change, text, isGood, onAccent, className }: { change: number; text: string; isGood: boolean; onAccent?: boolean; className?: string }) {
  const Icon = change > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <Chip
      variant="soft"
      size="sm"
      color={change === 0 ? "default" : isGood ? "success" : "danger"}
      className={cn("w-fit tabular-nums", onAccent && "bg-accent-foreground/10 text-accent-foreground", className)}
    >
      {change !== 0 && <Icon size={14} aria-hidden />}
      {text}
    </Chip>
  );
}

// Which colour is which; only with two or more series
export function ChartLegend({ items }: { items: { label: string; fill: ChartFill }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5 text-xs text-muted">
          <span aria-hidden className={cn("size-2.5 rounded-sm", FILLS[item.fill])} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

export interface ChartBar {
  key: string;
  // Says what the bar is in its tooltip, e.g. "14 Dec"
  label: string;
  // Bottom to top
  parts: { label: string; value: number; fill: ChartFill }[];
}

// One thin bar per day (7 to 90 of them) over two dashed guide lines; a bar's parts show on hover.
// Only a few dates sit under the axis: the first, two between and the last
// `isCompact`: a preview in a tile that fills its height, with thicker bars and no guides
export function BarChart({ bars, ticks, isCompact, className }: { bars: ChartBar[]; ticks: string[]; isCompact?: boolean; className?: string }) {
  const totals = bars.map((bar) => bar.parts.reduce((sum, part) => sum + part.value, 0));
  const max = Math.max(1, ...totals);
  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      <div className={cn("relative", isCompact ? "h-30 grow" : "h-44 max-sm:h-36")}>
        {!isCompact && (
          <>
            <span aria-hidden className="absolute inset-x-0 top-0 border-t border-dashed border-border" />
            <span aria-hidden className="absolute inset-x-0 top-1/2 border-t border-dashed border-border" />
          </>
        )}
        <ul className={cn("relative flex h-full items-stretch", isCompact ? "gap-1.5" : bars.length > 45 ? "gap-px" : "gap-1")}>
          {bars.map((bar, index) => {
            const total = totals[index];
            const parts = bar.parts.filter((part) => part.value > 0);
            return (
              <li key={bar.key} className="flex min-w-0 flex-1">
                <Tooltip className="h-full w-full items-end" content={`${bar.label}: ${bar.parts.map((part) => part.label).join(" · ")}`}>
                  <span tabIndex={total ? 0 : -1} className="flex h-full w-full items-end rounded-t-md outline-none focus-visible:ring-2 focus-visible:ring-focus">
                    {total ? (
                      <span
                        className="flex w-full flex-col-reverse gap-px overflow-hidden rounded-t-md transition-[height] duration-(--duration-slow) ease-out"
                        style={{ height: `max(0.375rem, ${(total / max) * 100}%)` }}
                      >
                        {parts.map((part) => (
                          <span
                            key={part.label}
                            className={isCompact && part.fill === "accent" ? "bg-linear-to-b from-accent to-accent-deep" : FILLS[part.fill]}
                            style={{ flexGrow: part.value }}
                          />
                        ))}
                      </span>
                    ) : (
                      <span className={cn("w-full", isCompact ? "h-1.5 rounded-sm bg-accent-soft" : "h-1 rounded-full bg-default")} />
                    )}
                  </span>
                </Tooltip>
              </li>
            );
          })}
        </ul>
      </div>
      <div aria-hidden className="flex justify-between text-xs text-muted">
        {ticks.map((tick, index) => (
          <span key={`${tick}-${index}`}>{tick}</span>
        ))}
      </div>
    </div>
  );
}

// A small line of the same days in a stat tile; drawn in the text's colour
export function Sparkline({ values, className }: { values: number[]; className?: string }) {
  if (values.length < 2) return null;
  const max = Math.max(1, ...values);
  const points = values.map((value, index) => `${((index / (values.length - 1)) * 96).toFixed(1)},${(30 - (value / max) * 26).toFixed(1)}`).join(" ");
  return (
    <svg aria-hidden viewBox="0 0 96 32" className={cn("h-8 w-24 shrink-0 overflow-visible", className)}>
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

const STROKES = {
  accent: "stroke-accent",
  "accent-soft": "stroke-accent/45",
  success: "stroke-success",
  warning: "stroke-warning",
  danger: "stroke-danger",
  muted: "stroke-muted",
} as const;

// Parts of one whole as a ring, the total in its middle. Pair it with BarRow-style rows for the names
export function DonutChart({
  parts,
  value,
  caption,
  className,
}: {
  parts: { key: string; value: number; fill: ChartFill }[];
  value: ReactNode;
  caption?: ReactNode;
  className?: string;
}) {
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const circumference = 2 * Math.PI * 42;
  let offset = 0;
  return (
    <div className={cn("relative size-28 shrink-0", className)}>
      <svg aria-hidden viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle cx="50" cy="50" r="42" fill="none" strokeWidth={12} className="stroke-default" />
        {total > 0 &&
          parts
            .filter((part) => part.value > 0)
            .map((part) => {
              const length = (part.value / total) * circumference;
              const circle = (
                <circle
                  key={part.key}
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  strokeWidth={12}
                  className={STROKES[part.fill]}
                  strokeDasharray={`${length} ${circumference - length}`}
                  strokeDashoffset={-offset}
                />
              );
              offset += length;
              return circle;
            })}
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-foreground tabular-nums">{value}</span>
        {caption && <span className="text-xs text-muted">{caption}</span>}
      </span>
    </div>
  );
}

interface KpiTileProps {
  icon: LucideIcon;
  tone: IconTone;
  label: string;
  value: ReactNode;
  // Under the number: the change, or what it is made of
  footer?: ReactNode;
  // Beside the number from sm up, e.g. a Sparkline
  aside?: ReactNode;
  // The page's main number, on the accent
  isAccent?: boolean;
  className?: string;
}

// One headline number of a dashboard; a row of 2 to 4 of them opens the page. On a phone the icon sits over the name
export function KpiTile({ icon: Icon, tone, label, value, footer, aside, isAccent, className }: KpiTileProps) {
  return (
    <Card variant={isAccent ? "accent" : "default"} padding="lg" className={cn("flex min-w-0 flex-col gap-3.5 max-sm:p-4", !isAccent && "border border-border/60", className)}>
      <div className="flex items-center gap-2.5 max-sm:flex-col max-sm:items-start max-sm:gap-2">
        {isAccent ? (
          <span aria-hidden className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent-foreground/15">
            <Icon size={18} />
          </span>
        ) : (
          <IconBadge icon={Icon} tone={tone} />
        )}
        <h2 className={cn("min-w-0 text-sm font-medium", !isAccent && "text-muted")}>{label}</h2>
      </div>
      <div className="flex items-end justify-between gap-3">
        <span className={cn("text-2xl font-bold tabular-nums", !isAccent && "text-foreground")}>{value}</span>
        {aside && <span className="max-sm:hidden">{aside}</span>}
      </div>
      {footer && <div className="mt-auto flex flex-wrap items-center gap-2">{footer}</div>}
    </Card>
  );
}

// One row of a ranked list: name, number, share, and a thin bar under them. `ratio` 0 to 1
export function BarRow({
  label,
  value,
  share,
  ratio,
  fill = "accent",
  dot,
  children,
}: {
  label: ReactNode;
  value?: string;
  share?: string;
  ratio: number;
  fill?: ChartFill;
  // A colour mark before the name, when the colour means something
  dot?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2 text-sm">
        {dot && <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", FILLS[fill])} />}
        <span className="min-w-0 flex-1 wrap-break-word text-foreground">{label}</span>
        {value != null && <span className="font-semibold text-foreground tabular-nums">{value}</span>}
        {share && <span className="w-10 text-right text-xs text-muted tabular-nums">{share}</span>}
      </div>
      <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-default">
        <span className={cn("block h-full rounded-full transition-[width] duration-(--duration-slow) ease-out", FILLS[fill])} style={{ width: `${Math.min(1, ratio) * 100}%` }} />
      </span>
      {children}
    </div>
  );
}
