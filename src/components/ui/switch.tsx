"use client";

import type { ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";

interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: ReactNode;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}

// heroui-native Switch: 48×24 track, 28×20 pill thumb
export function Switch({ checked, onCheckedChange, label, disabled, className, ...aria }: SwitchProps) {
  return (
    <label className={cn("inline-flex cursor-pointer items-center gap-3", disabled && "cursor-not-allowed opacity-(--opacity-disabled)", className)}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={aria["aria-label"]}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className={cn(
          "relative h-6 w-12 shrink-0 rounded-full transition-colors duration-(--duration-normal)",
          checked ? "bg-accent" : "bg-default-hover",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 h-5 w-7 rounded-full bg-white shadow-field transition-transform duration-(--duration-normal) ease-out",
            checked && "translate-x-4",
          )}
        />
      </button>
      {label}
    </label>
  );
}
