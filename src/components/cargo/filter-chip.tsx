"use client";

import { Pencil, X } from "lucide-react";
import { cn } from "@/helpers/utils/cn";

interface FilterChipProps {
  label: string;
  isActive: boolean;
  onSelect: () => void;
  onEdit?: () => void;
  onRemove?: () => void;
  editLabel?: string;
  removeLabel?: string;
}

// A saved Board filter (load-board board/saved-filters-bar.tsx). The active
// chip is filled with the accent and shows edit / remove buttons.
export function FilterChip({ label, isActive, onSelect, onEdit, onRemove, editLabel = "Edit", removeLabel = "Remove" }: FilterChipProps) {
  const hasActions = isActive && (onEdit || onRemove);
  return (
    <div
      className={cn(
        "inline-flex h-9 shrink-0 items-center gap-2 rounded-full border pl-4 text-sm font-medium transition-colors duration-(--duration-fast)",
        hasActions ? "pr-2" : "pr-4",
        isActive ? "border-accent bg-accent text-accent-foreground" : "border-border bg-surface text-foreground hover:bg-surface-hover",
      )}
    >
      <button type="button" onClick={onSelect} aria-pressed={isActive} className="max-w-56 truncate">
        {label}
      </button>
      {isActive && onEdit && (
        <button
          type="button"
          onClick={onEdit}
          aria-label={editLabel}
          className="flex size-6 items-center justify-center rounded-full bg-accent-foreground/20 hover:bg-accent-foreground/30"
        >
          <Pencil size={12} aria-hidden />
        </button>
      )}
      {isActive && onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel}
          className="flex size-6 items-center justify-center rounded-full bg-accent-foreground/20 hover:bg-accent-foreground/30"
        >
          <X size={14} aria-hidden />
        </button>
      )}
    </div>
  );
}
