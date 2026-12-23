"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";

const VIEWPORT_MARGIN = 8;

// Hover / keyboard-focus label for icon-only buttons (web only: no hover on mobile).
// CSS shows and hides it; JS only slides the bubble sideways when it would cross the
// screen's edge.
export function Tooltip({ content, side = "top", children, className }: { content: ReactNode; side?: "top" | "bottom"; children: ReactNode; className?: string }) {
  const bubbleRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const bubble = bubbleRef.current;
    if (!bubble) return;
    // Fires when the bubble goes from display:none to shown, before it is painted
    const observer = new ResizeObserver(() => {
      if (!bubble.offsetWidth) return;
      bubble.style.marginLeft = "";
      const { left, right } = bubble.getBoundingClientRect();
      const overflow = right - (document.documentElement.clientWidth - VIEWPORT_MARGIN);
      // Wider than the screen: keep the start of the text in view
      const shift = Math.max(VIEWPORT_MARGIN - left, Math.min(0, -overflow));
      if (shift) bubble.style.marginLeft = `${shift}px`;
    });
    observer.observe(bubble);
    return () => observer.disconnect();
  }, []);

  return (
    <span className={cn("group/tooltip relative inline-flex", className)}>
      {children}
      <span
        ref={bubbleRef}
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
