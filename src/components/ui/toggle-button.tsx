import type { ComponentProps, ReactNode } from "react";
import { tv } from "tailwind-variants";

// An on/off action with an optional count (forum like / dislike). Muted while
// off; filled with the soft tone while on. `aria-pressed` tells screen readers
const toggleButtonVariants = tv({
  base: [
    "relative inline-flex h-8 shrink-0 select-none items-center justify-center gap-1.5 rounded-3xl px-3 text-sm font-medium tabular-nums",
    "transition-[background-color,color,transform] duration-(--duration-fast) ease-out active:scale-[0.97]",
    "outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:pointer-events-none disabled:opacity-(--opacity-disabled)",
  ],
  variants: {
    tone: { accent: "", danger: "" },
    isPressed: { true: "", false: "text-muted hover:bg-default-soft hover:text-foreground" },
  },
  compoundVariants: [
    { tone: "accent", isPressed: true, className: "bg-accent-soft text-accent-soft-foreground hover:bg-accent-soft-hover" },
    { tone: "danger", isPressed: true, className: "bg-danger-soft text-danger-soft-foreground hover:bg-danger-soft-hover" },
  ],
  defaultVariants: { tone: "accent", isPressed: false },
});

interface ToggleButtonProps extends Omit<ComponentProps<"button">, "children"> {
  isPressed: boolean;
  icon: ReactNode;
  count?: number;
  tone?: "accent" | "danger";
  // The action's name; the count is read after it
  label: string;
}

export function ToggleButton({ isPressed, icon, count, tone, label, className, type = "button", ...props }: ToggleButtonProps) {
  return (
    <button
      type={type}
      aria-pressed={isPressed}
      aria-label={count === undefined ? label : `${label}, ${count}`}
      className={toggleButtonVariants({ tone, isPressed, className })}
      {...props}
    >
      {icon}
      {count !== undefined && <span aria-hidden>{count}</span>}
    </button>
  );
}
