"use client";

import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { cn } from "@/helpers/utils/cn";

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  // Called once every slot is filled (typed or pasted)
  onComplete?: (value: string) => void;
  isInvalid?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  "aria-label"?: string;
  "aria-describedby"?: string;
}

// One-time code input (mobile: heroui InputOTP): one box per digit, auto-advance,
// Backspace goes back, arrows move, pasting a whole code fills every box.
export function OtpInput({ value, onChange, length = 6, onComplete, isInvalid, disabled, autoFocus, ...aria }: OtpInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");

  const focus = (index: number) => refs.current[Math.max(0, Math.min(length - 1, index))]?.focus();

  const update = (next: string) => {
    const clean = next.replace(/\D/g, "").slice(0, length);
    onChange(clean);
    if (clean.length === length) onComplete?.(clean);
  };

  const setDigit = (index: number, digit: string) => {
    const chars = digits.slice();
    chars[index] = digit;
    update(chars.join(""));
  };

  const onKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (digits[index]) setDigit(index, "");
      else if (index > 0) {
        setDigit(index - 1, "");
        focus(index - 1);
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focus(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focus(index + 1);
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pasted) return;
    update(pasted);
    focus(pasted.length);
  };

  return (
    <div role="group" aria-label={aria["aria-label"]} aria-describedby={aria["aria-describedby"]} className="flex justify-center gap-2 sm:gap-3">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            refs.current[index] = el;
          }}
          value={digit}
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={1}
          disabled={disabled}
          autoFocus={autoFocus && index === 0}
          aria-label={`${index + 1} / ${length}`}
          aria-invalid={isInvalid || undefined}
          onChange={(e) => {
            const typed = e.target.value.replace(/\D/g, "");
            if (!typed) return;
            // A typed digit replaces the box; several (autofill) spill into the next ones
            if (typed.length > 1) {
              update(digits.slice(0, index).join("") + typed);
              focus(index + typed.length);
              return;
            }
            setDigit(index, typed);
            focus(index + 1);
          }}
          onKeyDown={(e) => onKeyDown(index, e)}
          onPaste={onPaste}
          onFocus={(e) => e.target.select()}
          className={cn(
            "h-12 w-full max-w-12 min-w-0 rounded-field bg-field text-center text-xl font-semibold text-field-foreground tabular-nums shadow-field sm:h-14 sm:max-w-14",
            "transition-[box-shadow,background-color] duration-(--duration-fast) outline-none hover:bg-field-hover focus:ring-2 focus:ring-focus",
            "disabled:opacity-(--opacity-disabled) aria-invalid:ring-2 aria-invalid:ring-danger",
          )}
        />
      ))}
    </div>
  );
}
