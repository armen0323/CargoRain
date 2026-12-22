"use client";

import { Search, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";
import { fieldVariants } from "./field";

type InputGroupProps = ComponentProps<"input"> & {
  variant?: "primary" | "secondary" | "soft" | "ghost";
  // Icon or text before / after the value, e.g. a search icon or "kg"
  start?: ReactNode;
  end?: ReactNode;
};

// heroui-native InputGroup: a field with adornments. The whole group gets the focus ring
export function InputGroup({ variant, start, end, className, ...props }: InputGroupProps) {
  return (
    <div
      className={fieldVariants({
        variant,
        className: cn(
          "flex items-center gap-2 focus-within:ring-2 focus-within:ring-focus has-disabled:opacity-(--opacity-disabled) has-aria-invalid:ring-2 has-aria-invalid:ring-danger",
          className,
        ),
      })}
    >
      {start && <span className="flex shrink-0 items-center text-muted">{start}</span>}
      <input className="h-full min-w-0 flex-1 bg-transparent py-3 text-ellipsis outline-none placeholder:text-field-placeholder disabled:cursor-not-allowed" {...props} />
      {end && <span className="flex shrink-0 items-center text-sm text-muted">{end}</span>}
    </div>
  );
}

type SearchFieldProps = Omit<InputGroupProps, "start" | "end" | "onChange" | "value"> & {
  value: string;
  onValueChange: (value: string) => void;
};

// Search input with an icon and a clear button (mobile: heroui SearchField)
export function SearchField({ value, onValueChange, variant = "secondary", ...props }: SearchFieldProps) {
  const { t } = useTranslation();
  return (
    <InputGroup
      type="search"
      role="searchbox"
      variant={variant}
      value={value}
      onChange={(e) => onValueChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Escape" && value) {
          e.preventDefault();
          onValueChange("");
        }
      }}
      start={<Search size={18} aria-hidden />}
      end={
        value ? (
          <button
            type="button"
            onClick={() => onValueChange("")}
            aria-label={t("common.clear", { defaultValue: "Clear" })}
            className="flex size-6 items-center justify-center rounded-full bg-muted/20 text-foreground hover:bg-muted/30"
          >
            <X size={14} aria-hidden />
          </button>
        ) : undefined
      }
      className="[&_input::-webkit-search-cancel-button]:appearance-none"
      {...props}
    />
  );
}
