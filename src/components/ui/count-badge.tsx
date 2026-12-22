import { cn } from "@/helpers/utils/cn";

interface CountBadgeProps {
  // Nothing renders for 0 / undefined
  count?: number;
  // Above it shows "99+"
  max?: number;
  // dot: a small dot with no number (an unread item in a list)
  variant?: "count" | "dot";
  // Read by screen readers instead of the bare number, e.g. "3 unread"
  label?: string;
  // accent: something new, calmer than the danger red (the notifications page)
  // surface: not news but a total, beside a title on a tint
  tone?: "danger" | "accent" | "surface";
  size?: "md" | "lg";
  className?: string;
}

// The unread badge: on the bell, a sidebar link, an unread notification.
// Danger-coloured as on the mobile tab bar; tabular digits so it doesn't jitter.
export function CountBadge({ count, max = 99, variant = "count", label, tone = "danger", size = "md", className }: CountBadgeProps) {
  if (variant === "dot")
    return (
      <span
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={!label}
        className={cn("size-2.5 shrink-0 rounded-full", tone === "accent" ? "bg-accent" : "bg-danger", className)}
      />
    );
  if (!count || count <= 0) return null;
  return (
    <span
      aria-label={label}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full tabular-nums",
        size === "lg" ? "h-7 min-w-8 px-2.5 text-base font-bold tall:h-8" : "h-5 min-w-5 px-1.5 text-xs font-semibold",
        tone === "surface" ? "bg-surface text-accent-strong" : tone === "accent" ? "bg-accent text-accent-foreground" : "bg-danger text-danger-foreground",
        className,
      )}
    >
      {count > max ? `${max}+` : count}
    </span>
  );
}
