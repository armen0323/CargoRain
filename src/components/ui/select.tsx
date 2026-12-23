"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";
import { fieldVariants } from "./field";
import { PopoverPanel, usePopover } from "./popover";

export interface SelectOption<T extends string = string> {
  value: T;
  label: ReactNode;
  // Plain text for type-ahead when `label` is a node
  textValue?: string;
  description?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

interface SelectProps<T extends string> {
  options: SelectOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  placeholder?: ReactNode;
  variant?: "primary" | "secondary";
  size?: "sm" | "md";
  disabled?: boolean;
  name?: string;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

// Custom listbox select (mobile: heroui Select in a bottom sheet). Looks like
// a field; the open list is a themed popover with check marks, hover/active
// rows and full keyboard support (arrows, Home/End, Enter, Esc, type-ahead).
export function Select<T extends string>({ options, value, onChange, placeholder = "Select…", variant, size = "md", disabled, name, id, className, ...aria }: SelectProps<T>) {
  const listId = useId();
  const { isOpen, setIsOpen, triggerRef, panelRef, position } = usePopover<HTMLButtonElement>();
  const selectedIndex = options.findIndex((o) => o.value === value);
  const [activeIndex, setActiveIndex] = useState(-1);
  const typeahead = useRef({ text: "", time: 0 });
  // Set on opening and by the keyboard: bring the active row into view once. Never by the pointer, or the list
  // would fight the wheel, pulling back the row it has just scrolled away from
  const shouldReveal = useRef(false);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null;

  useEffect(() => {
    // `position` caps the list's height: before it there is nothing to scroll
    if (!isOpen || !position || !shouldReveal.current) return;
    shouldReveal.current = false;
    document.getElementById(`${listId}-${activeIndex}`)?.scrollIntoView({ block: "nearest" });
  }, [isOpen, position, activeIndex, listId]);

  const open = () => {
    if (disabled) return;
    shouldReveal.current = true;
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : options.findIndex((o) => !o.disabled));
    setIsOpen(true);
  };
  const close = () => {
    setIsOpen(false);
    triggerRef.current?.focus();
  };
  const choose = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) return;
    onChange(option.value);
    close();
  };
  const move = (from: number, step: 1 | -1) => {
    for (let i = 1; i <= options.length; i++) {
      const next = (from + step * i + options.length) % options.length;
      if (!options[next].disabled) return next;
    }
    return from;
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!isOpen) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        open();
      }
      return;
    }
    shouldReveal.current = true;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((i) => move(i, 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((i) => move(i, -1));
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(move(-1, 1));
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(move(options.length, -1));
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(activeIndex);
        break;
      case "Escape":
      case "Tab":
        if (event.key === "Escape") event.preventDefault();
        setIsOpen(false);
        break;
      default:
        if (event.key.length === 1) {
          const now = Date.now();
          const t = typeahead.current;
          t.text = now - t.time < 600 ? t.text + event.key.toLowerCase() : event.key.toLowerCase();
          t.time = now;
          const match = options.findIndex((o) => !o.disabled && (o.textValue ?? String(o.label)).toLowerCase().startsWith(t.text));
          if (match >= 0) setActiveIndex(match);
        }
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        aria-activedescendant={isOpen && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
        aria-label={aria["aria-label"]}
        aria-invalid={aria["aria-invalid"]}
        aria-describedby={aria["aria-describedby"]}
        disabled={disabled}
        onClick={() => (isOpen ? setIsOpen(false) : open())}
        onKeyDown={onKeyDown}
        className={fieldVariants({
          variant,
          className: cn("flex cursor-pointer items-center gap-2 text-left", size === "sm" && "min-h-10 text-sm", isOpen && "ring-2 ring-focus", className),
        })}
      >
        {selected?.icon && <span className="shrink-0 text-muted">{selected.icon}</span>}
        <span className={cn("flex-1 truncate", !selected && "text-field-placeholder")}>{selected ? selected.label : placeholder}</span>
        <ChevronDown size={16} aria-hidden className={cn("shrink-0 text-muted transition-transform duration-(--duration-normal)", isOpen && "rotate-180")} />
      </button>
      {name && <input type="hidden" name={name} value={value ?? ""} />}

      <PopoverPanel isOpen={isOpen} panelRef={panelRef} position={position} matchTriggerWidth>
        <div role="listbox" id={listId} aria-label={aria["aria-label"]} className="flex flex-col gap-0.5">
          {options.map((option, index) => {
            const isSelected = index === selectedIndex;
            const isActive = index === activeIndex;
            return (
              <div
                key={option.value}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={isSelected}
                aria-disabled={option.disabled || undefined}
                onPointerMove={() => {
                  shouldReveal.current = false;
                  if (!option.disabled) setActiveIndex(index);
                }}
                onClick={() => choose(index)}
                className={cn(
                  "flex min-h-10 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors duration-(--duration-fast)",
                  isActive && "bg-default-soft-hover",
                  isSelected && "font-medium text-accent-soft-foreground",
                  option.disabled && "cursor-not-allowed opacity-(--opacity-disabled)",
                )}
              >
                {option.icon && <span className={cn("shrink-0", isSelected ? "text-accent-strong" : "text-muted")}>{option.icon}</span>}
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate">{option.label}</span>
                  {option.description && <span className="truncate text-xs font-normal text-muted">{option.description}</span>}
                </span>
                <Check size={16} aria-hidden className={cn("shrink-0 text-accent-strong", !isSelected && "invisible")} />
              </div>
            );
          })}
        </div>
      </PopoverPanel>
    </>
  );
}
