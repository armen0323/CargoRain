"use client";

import { Fragment, useEffect, useRef } from "react";
import { Chip, type ChipColor } from "@/components/ui/chip";
import { ToneDot, type IconTone } from "@/components/ui/icon-badge";
import { cn } from "@/helpers/utils/cn";
import { StatusDot } from "./status-chip";

export interface FilterChipItem<T extends string> {
  // undefined: no filter ("All")
  value?: T;
  label: string;
  // A dot before the label, in a status's colour
  color?: ChipColor;
  // Or a dot in a category's tone (its IconBadge colour)
  tone?: IconTone;
  count?: number;
  // A thin line before it: another kind of filter starts here
  hasDivider?: boolean;
}

interface FilterChipsProps<T extends string> {
  label: string;
  items: FilterChipItem<T>[];
  value?: T;
  onChange: (value?: T) => void;
  // One line that scrolls sideways at any width (the sticky bar)
  isSingleLine?: boolean;
}

// All · Active · Covered …: one choice out of a row of chips (My Shipments, Favorites).
// Phones scroll the row sideways, wider screens wrap it
export function FilterChips<T extends string>({ label, items, value, onChange, isSingleLine }: FilterChipsProps<T>) {
  const ref = useRef<HTMLDivElement>(null);
  // The chosen chip may sit past the edge of the line: bring it into view
  useEffect(() => {
    const row = ref.current;
    const chosen = row?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (row && chosen) row.scrollLeft += chosen.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - chosen.clientWidth) / 2;
  }, [value, items.length]);
  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      className={cn("flex gap-2 overflow-x-auto", isSingleLine ? "min-w-0 flex-1 [scrollbar-width:none]" : "-mx-4 px-4 pb-0.5 md:mx-0 md:flex-wrap md:overflow-visible md:px-0")}
    >
      {items.map((item) => {
        const isOn = item.value === value;
        return (
          <Fragment key={item.value ?? "all"}>
            {item.hasDivider && <span aria-hidden className="mx-1 h-5 w-px shrink-0 self-center bg-border-secondary" />}
            <Chip size="filter" variant="outline" color={isOn ? "inverse" : "default"} aria-pressed={isOn} onClick={() => onChange(item.value)}>
              {item.color && <StatusDot color={item.color} />}
              {item.tone && <ToneDot tone={item.tone} />}
              {item.label}
              {item.count != null && <span className="font-normal tabular-nums opacity-80">{item.count}</span>}
            </Chip>
          </Fragment>
        );
      })}
    </div>
  );
}
