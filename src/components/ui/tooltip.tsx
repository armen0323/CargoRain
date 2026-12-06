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
          "pointer-events-none absolute left-1/2 z-(--z-dialog) -translate-x-1/2 rounded-lg bg-background-inverse px-2 py-1 text-xs font-medium whitespace-nowrap text-background shadow-popover",
          // display:none until shown: a hidden but laid-out bubble at the screen's edge
          // widens the page, and phones then zoom the whole page out to fit it
          "hidden transition-[opacity,display] transition-discrete duration-(--duration-fast) starting:opacity-0",
          "group-hover/tooltip:block group-hover/tooltip:delay-300 group-has-focus-visible/tooltip:block",
          side === "top" ? "bottom-full mb-2" : "top-full mt-2",
        )}
      >
        {content}
      </span>
    </span>
  );
}
