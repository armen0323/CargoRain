"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/helpers/utils/cn";

type Placement = "bottom-start" | "bottom-end";

interface Position {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  side: "top" | "bottom";
}

const GAP = 6;
const VIEWPORT_MARGIN = 8;

// Positions a floating panel next to its trigger: below by default, flipped
// above when there isn't room. Rendered in a portal with `position: fixed`, so
// it isn't clipped by cards or groups with `overflow: hidden`.
// `maxHeight` caps the panel (lists scroll past it); `minSpace` is the room it
// needs below the trigger before it flips above.
export function usePopover<T extends HTMLElement>(placement: Placement = "bottom-start", { maxHeight = 320, minSpace = 220 }: { maxHeight?: number; minSpace?: number } = {}) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<T>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<Position | null>(null);

  const update = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom - GAP - VIEWPORT_MARGIN;
    const above = rect.top - GAP - VIEWPORT_MARGIN;
    const side = below < minSpace && above > below ? "top" : "bottom";
    const panelWidth = panelRef.current?.offsetWidth ?? rect.width;
    const rawLeft = placement === "bottom-end" ? rect.right - panelWidth : rect.left;
    setPosition({
      top: side === "bottom" ? rect.bottom + GAP : rect.top - GAP,
      left: Math.max(VIEWPORT_MARGIN, Math.min(rawLeft, window.innerWidth - panelWidth - VIEWPORT_MARGIN)),
      width: rect.width,
      maxHeight: Math.min(maxHeight, side === "bottom" ? below : above),
      side,
    });
  }, [placement, maxHeight, minSpace]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    update();
    // Again once the panel has mounted and its real width is known
    const frame = requestAnimationFrame(update);
    window.addEventListener("resize", update);
    // The page or a dialog moved the trigger. The panel's own list scrolling moves nothing
    const onScroll = (event: Event) => {
      if (!panelRef.current?.contains(event.target as Node)) update();
    };
    window.addEventListener("scroll", onScroll, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [isOpen, update]);

  // Close on a click outside the trigger and the panel
  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      setIsOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [isOpen]);

  return { isOpen, setIsOpen, triggerRef, panelRef, position };
}

interface PopoverPanelProps {
  isOpen: boolean;
  panelRef: RefObject<HTMLDivElement | null>;
  position: Position | null;
  // Match the trigger's width (Select) or size to content (Menu)
  matchTriggerWidth?: boolean;
  className?: string;
  children: ReactNode;
}

// A modal <dialog> sits in the top layer and makes the rest of the page inert,
// so a popover opened from inside one (a Select in the filters dialog) must
// render inside that dialog rather than at the end of <body>
const getPortalTarget = () => {
  const dialogs = document.querySelectorAll("dialog[open]");
  return dialogs[dialogs.length - 1] ?? document.body;
};

// The floating surface: overlay color, radius-2xl, overlay shadow + border, enter animation
export function PopoverPanel({ isOpen, panelRef, position, matchTriggerWidth, className, children }: PopoverPanelProps) {
  if (!isOpen || typeof document === "undefined") return null;
  return createPortal(
    <div
      ref={panelRef}
      data-side={position?.side}
      style={{
        position: "fixed",
        top: position?.top ?? -9999,
        left: position?.left ?? -9999,
        width: matchTriggerWidth ? position?.width : undefined,
        maxHeight: position?.maxHeight,
        transform: position?.side === "top" ? "translateY(-100%)" : undefined,
      }}
      className={cn(
        "z-(--z-dialog) flex min-w-44 flex-col overflow-y-auto overscroll-contain rounded-2xl border border-border bg-overlay p-1 text-overlay-foreground shadow-popover",
        "animate-popover-in",
        className,
      )}
    >
      {children}
    </div>,
    getPortalTarget(),
  );
}
