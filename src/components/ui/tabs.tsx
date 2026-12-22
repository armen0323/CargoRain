"use client";

import { cn } from "@/helpers/utils/cn";

interface TabsProps<T extends string> {
  items: { value: T; label: React.ReactNode; count?: number }[];
  value: T;
  onValueChange: (value: T) => void;
  // primary: segmented pill (Board's Loads/Trucks switch); secondary: underline;
  // pills: separate 36px pills over a grid of cards (a company's loads and trucks)
  // soft: a white pill, the chosen one on the accent's tint (light / dark on Account)
  variant?: "primary" | "secondary" | "pills" | "soft";
  fullWidth?: boolean;
  // sm: 14px labels, for three tabs in a phone's sticky bar (forum)
  size?: "md" | "sm";
  className?: string;
  "aria-label"?: string;
}

// heroui-native Tabs. Rendered as a tablist; arrow keys move between tabs
export function Tabs<T extends string>({ items, value, onValueChange, variant = "primary", fullWidth, size = "md", className, ...aria }: TabsProps<T>) {
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const index = items.findIndex((i) => i.value === value);
    const next = items[(index + (event.key === "ArrowRight" ? 1 : -1) + items.length) % items.length];
    onValueChange(next.value);
  };

  return (
    <div
      role="tablist"
      aria-label={aria["aria-label"]}
      onKeyDown={onKeyDown}
      className={cn(
        "inline-flex items-center",
        size === "md" && "gap-1",
        variant === "primary" && "rounded-3xl bg-default p-[3px]",
        variant === "secondary" && "border-b border-border",
        variant === "pills" && "gap-2",
        variant === "soft" && "rounded-3xl border border-border bg-surface p-[3px]",
        fullWidth && "flex w-full",
        className,
      )}
    >
      {items.map((item) => {
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onValueChange(item.value)}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 font-medium whitespace-nowrap transition-colors duration-(--duration-fast)",
              variant === "pills"
                ? "h-9 rounded-3xl px-4 text-sm font-semibold"
                : size === "sm"
                  ? "px-2 py-1.5 text-sm max-[23.4rem]:px-1.5 max-[23.4rem]:text-xs"
                  : cn("px-3 py-1.5 text-base", fullWidth && "max-[23.4rem]:text-sm"),
              fullWidth && "flex-1 max-[23.4rem]:gap-1 max-[23.4rem]:px-1.5",
              variant === "primary" && "rounded-3xl",
              variant === "primary" && selected && "bg-segment text-segment-foreground shadow-field",
              variant === "secondary" && "-mb-px border-b-2",
              variant === "secondary" && (selected ? "border-accent text-foreground" : "border-transparent"),
              variant === "pills" && (selected ? "bg-background-inverse text-background" : "bg-surface text-foreground hover:bg-surface-hover"),
              variant === "soft" && "rounded-3xl px-3.5 font-semibold",
              variant === "soft" && selected && "bg-accent-soft text-accent-soft-foreground",
              variant !== "pills" && !selected && "text-muted hover:text-foreground",
            )}
          >
            {item.label}
            {item.count != null && (
              <span className={variant === "pills" ? "font-normal tabular-nums opacity-80" : "rounded-full bg-accent-soft px-1.5 text-xs text-accent-soft-foreground"}>
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
