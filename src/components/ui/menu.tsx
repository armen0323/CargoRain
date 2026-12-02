"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";
import { PopoverPanel, usePopover } from "./popover";

export interface MenuItem {
  key: string;
  label: ReactNode;
  icon?: ReactNode;
  // Right-aligned hint, e.g. a check mark for the current sort
  end?: ReactNode;
  onSelect: () => void;
  isDestructive?: boolean;
  disabled?: boolean;
  // Draw a separator above this item
  separator?: boolean;
}

interface MenuProps {
  // Render prop so any button can be the trigger
  trigger: (props: {
    ref: React.RefObject<HTMLButtonElement | null>;
    onClick: () => void;
    "aria-haspopup": "menu";
    "aria-expanded": boolean;
  }) => ReactNode;
  items: MenuItem[];
  align?: "start" | "end";
  label?: string;
}

// Dropdown actions menu (mobile: board/sort-menu, company/company-menu).
// Arrow keys move focus, Enter selects, Esc closes and returns focus.
export function Menu({ trigger, items, align = "start", label }: MenuProps) {
  const { isOpen, setIsOpen, triggerRef, panelRef, position } = usePopover<HTMLButtonElement>(align === "end" ? "bottom-end" : "bottom-start");
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (isOpen) requestAnimationFrame(() => itemRefs.current.find((el) => el && !el.disabled)?.focus());
  }, [isOpen]);

  const close = () => {
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const enabled = itemRefs.current.filter((el): el is HTMLButtonElement => !!el && !el.disabled);
    const index = enabled.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      enabled[(index + step + enabled.length) % enabled.length]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Tab") {
      setIsOpen(false);
    }
  };

  return (
    <>
      {trigger({ ref: triggerRef, onClick: () => setIsOpen(!isOpen), "aria-haspopup": "menu", "aria-expanded": isOpen })}
      <PopoverPanel isOpen={isOpen} panelRef={panelRef} position={position}>
        <div role="menu" aria-label={label} onKeyDown={onKeyDown} className="flex flex-col gap-0.5">
          {items.map((item, i) => (
            <div key={item.key} role="none" className="flex flex-col gap-0.5">
              {item.separator && <div role="separator" className="mx-2 my-1 h-px bg-border" />}
              <button
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  item.onSelect();
                  close();
                }}
                className={cn(
                  "flex min-h-10 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm outline-none transition-colors duration-(--duration-fast)",
                  "hover:bg-default-soft-hover focus-visible:bg-default-soft-hover disabled:opacity-(--opacity-disabled)",
                  item.isDestructive ? "text-danger hover:bg-danger-soft focus-visible:bg-danger-soft" : "text-foreground",
                )}
              >
                {item.icon && <span className={cn("shrink-0", item.isDestructive ? "text-danger" : "text-muted")}>{item.icon}</span>}
                <span className="flex-1 truncate">{item.label}</span>
                {item.end}
              </button>
            </div>
          ))}
        </div>
      </PopoverPanel>
    </>
  );
}
