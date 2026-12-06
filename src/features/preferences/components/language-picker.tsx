"use client";

import { Check, Truck } from "lucide-react";
import { useId } from "react";
import { cn } from "@/helpers/utils/cn";
import { LANGUAGES, type LanguageCode } from "../languages";

interface LanguagePickerProps {
  value: LanguageCode;
  onChange: (code: LanguageCode) => void;
  "aria-label"?: string;
}

// Flag + greeting tiles, then the app's pitch in the chosen language
// (mobile: features/preferences/components/language-picker.tsx)
export function LanguagePicker({ value, onChange, ...aria }: LanguagePickerProps) {
  const name = useId();
  const selected = LANGUAGES.find((l) => l.code === value) ?? LANGUAGES[0];

  return (
    <div className="flex flex-col gap-4">
      <div role="radiogroup" aria-label={aria["aria-label"]} className="grid grid-cols-3 gap-3">
        {LANGUAGES.map((option) => (
          <label
            key={option.code}
            className={cn(
              "relative flex cursor-pointer flex-col items-center gap-1 rounded-3xl border-2 border-transparent bg-surface-secondary px-2 pt-5 pb-4 text-center",
              "transition-colors duration-(--duration-fast) hover:bg-surface-tertiary has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:ring-2 has-focus-visible:ring-focus",
            )}
          >
            <input type="radio" name={name} value={option.code} checked={option.code === value} onChange={() => onChange(option.code)} className="peer sr-only" />
            <span aria-hidden className="absolute top-2 right-2 hidden size-5 items-center justify-center rounded-full bg-accent text-accent-foreground peer-checked:flex">
              <Check size={12} strokeWidth={3} />
            </span>
            <span aria-hidden className="text-5xl leading-tight">
              {option.flag}
            </span>
            <span className="truncate text-lg font-bold text-foreground">{option.greeting}</span>
            <span className="truncate text-xs text-muted">{option.native}</span>
          </label>
        ))}
      </div>
      <div className="flex min-h-14 items-center gap-3 rounded-2xl bg-surface-secondary px-4 py-3">
        <Truck size={18} className="shrink-0 text-accent-strong" aria-hidden />
        <p className="text-base font-medium text-foreground">{selected.tagline}</p>
      </div>
    </div>
  );
}
