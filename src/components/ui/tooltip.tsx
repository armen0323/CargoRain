import type { ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";

// Hover / keyboard-focus label for icon-only buttons (web only: no hover on mobile).
// CSS-driven, so it works in server components and costs no JS.
export function Tooltip({ content, side = "top", children, className }: { content: ReactNode; side?: "top" | "bottom"; children: ReactNode; className?: string }) {
  return (
    <span className={cn("group/tooltip relative inline-flex", className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          "pointer-events-none absolute left-1/2 z-(--z-dialog) -translate-x-1/2 rounded-lg bg-background-inverse px-2 py-1 text-xs font-medium whitespace-nowrap text-background opacity-0 shadow-popover",
          "transition-opacity delay-0 duration-(--duration-fast) group-hover/tooltip:opacity-100 group-hover/tooltip:delay-300 group-has-focus-visible/tooltip:opacity-100",
          side === "top" ? "bottom-full mb-2" : "top-full mt-2",
        )}
      >
        {content}
      </span>
    </span>
  );
}
