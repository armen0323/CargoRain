"use client";

import { cn } from "@/helpers/utils/cn";

interface TabsProps<T extends string> {
  items: { value: T; label: React.ReactNode; count?: number }[];
  value: T;
  onValueChange: (value: T) => void;
  // primary: segmented pill (Board's Loads/Trucks switch); secondary: underline
  variant?: "primary" | "secondary";
  fullWidth?: boolean;
  className?: string;
  "aria-label"?: string;
}

// heroui-native Tabs. Rendered as a tablist; arrow keys move between tabs
export function Tabs<T extends string>({
  items,
  value,
  onValueChange,
  variant = "primary",
  fullWidth,
  className,
  ...aria
}: TabsProps<T>) {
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
        "inline-flex items-center gap-1",
        variant === "primary" ? "rounded-3xl bg-default p-[3px]" : "border-b border-border",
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
              "inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-base font-medium transition-colors duration-(--duration-fast)",
              fullWidth && "flex-1",
              variant === "primary" && "rounded-3xl",
              variant === "primary" && selected && "bg-segment text-segment-foreground shadow-field",
              variant === "secondary" && "-mb-px border-b-2",
              variant === "secondary" && (selected ? "border-accent text-foreground" : "border-transparent"),
              !selected && "text-muted hover:text-foreground",
            )}
          >
            {item.label}
            {item.count != null && (
              <span className="rounded-full bg-accent-soft px-1.5 text-xs text-accent-soft-foreground">{item.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
