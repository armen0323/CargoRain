"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";

// Native range inputs over a drawn track. The inputs are transparent except
// for their thumbs, so keyboard, touch and screen readers work as usual.
const THUMB =
  "pointer-events-none absolute inset-0 h-6 w-full appearance-none bg-transparent outline-none " +
  "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-accent [&::-webkit-slider-thumb]:bg-overlay [&::-webkit-slider-thumb]:shadow-field " +
  "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-accent [&::-moz-range-thumb]:bg-overlay " +
  "focus-visible:[&::-webkit-slider-thumb]:ring-4 focus-visible:[&::-webkit-slider-thumb]:ring-focus/40 focus-visible:[&::-moz-range-thumb]:ring-4 focus-visible:[&::-moz-range-thumb]:ring-focus/40";

interface SliderBaseProps {
  label: ReactNode;
  min: number;
  max: number;
  step?: number;
  // Formats the value shown next to the label ("50 km", "$1,000")
  format?: (value: number) => string;
  className?: string;
}

type SliderProps<T extends number | [number, number]> = SliderBaseProps & {
  value: T;
  // Fires once the user lets go (or on each key press), not on every pixel
  onChange: (value: T) => void;
};

// Single value (radius) or a range (price, weight, volume) — mobile: heroui Slider.
// The dragged value stays local; the parent gets it on release.
export function Slider<T extends number | [number, number]>({ label, min, max, step = 1, format = String, value, onChange, className }: SliderProps<T>) {
  const id = useId();
  const [draft, setDraft] = useState(value);
  // Follow outside changes (Reset)
  const [synced, setSynced] = useState(value);
  if (synced !== value) {
    setSynced(value);
    setDraft(value);
  }

  const isRange = Array.isArray(draft);
  const [low, high] = isRange ? (draft as [number, number]) : [min, draft as number];
  const pct = (v: number) => ((v - min) / (max - min)) * 100;
  const commit = () => onChange(draft);
  const output = isRange ? `${format(low)} – ${format(high)}` : format(high);

  const thumb = (index: 0 | 1, v: number) => (
    <input
      key={index}
      type="range"
      min={min}
      max={max}
      step={step}
      value={v}
      aria-labelledby={id}
      aria-valuetext={format(v)}
      onChange={(e) => {
        const next = Number(e.target.value);
        if (!isRange) return setDraft(next as T);
        setDraft((index === 0 ? [Math.min(next, high), high] : [low, Math.max(next, low)]) as T);
      }}
      onPointerUp={commit}
      onKeyUp={commit}
      onBlur={commit}
      className={THUMB}
    />
  );

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-center justify-between gap-3 px-1.5">
        <span id={id} className="text-base font-medium text-foreground">
          {label}
        </span>
        <output className="shrink-0 text-sm whitespace-nowrap text-muted tabular-nums">{output}</output>
      </div>
      <div className="relative h-6" style={{ "--lo": `${isRange ? pct(low) : 0}%`, "--hi": `${pct(high)}%` } as CSSProperties}>
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-default">
          <div className="absolute inset-y-0 left-(--lo) right-[calc(100%-var(--hi))] rounded-full bg-accent" />
        </div>
        {isRange ? [thumb(0, low), thumb(1, high)] : thumb(1, high)}
      </div>
    </div>
  );
}
