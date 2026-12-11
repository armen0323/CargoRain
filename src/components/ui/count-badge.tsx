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
  className?: string;
}

// The unread badge: on the bell, a sidebar link, an unread notification.
// Danger-coloured as on the mobile tab bar; tabular digits so it doesn't jitter.
export function CountBadge({ count, max = 99, variant = "count", label, className }: CountBadgeProps) {
  if (variant === "dot")
    return <span role={label ? "img" : undefined} aria-label={label} aria-hidden={!label} className={cn("size-2.5 shrink-0 rounded-full bg-danger", className)} />;
  if (!count || count <= 0) return null;
  return (
    <span
      aria-label={label}
      className={cn(
        "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-danger px-1.5 text-xs font-semibold text-danger-foreground tabular-nums",
        className,
      )}
    >
      {count > max ? `${max}+` : count}
    </span>
  );
}
