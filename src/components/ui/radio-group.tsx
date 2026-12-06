import { Check } from "lucide-react";
import { useId, type ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";

export interface RadioOption<T extends string> {
  value: T;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

interface RadioGroupProps<T extends string> {
  value: T | null;
  onChange: (value: T) => void;
  options: RadioOption<T>[];
  name?: string;
  // row: icon · label · radio dot, for choices with a description (company type);
  // tile: icon over the label with a check badge, for short labels in a narrow grid (theme)
  layout?: "row" | "tile";
  "aria-label"?: string;
  className?: string;
}

// One choice out of a few, shown as cards (sign-up company type: carrier /
// customer / both). Native radios, so arrow keys and forms work as usual.
export function RadioGroup<T extends string>({ value, onChange, options, name, layout = "row", className, ...aria }: RadioGroupProps<T>) {
  const fallbackName = useId();
  const isTile = layout === "tile";
  return (
    <div role="radiogroup" aria-label={aria["aria-label"]} className={cn("grid grid-cols-1 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]", className)}>
      {options.map((o) => (
        <label
          key={o.value}
          className={cn(
            "relative flex min-w-0 cursor-pointer rounded-3xl border-2 border-transparent bg-surface shadow-surface transition-colors duration-(--duration-fast)",
            isTile ? "flex-col items-center gap-2 px-3 pt-4 pb-3 text-center" : "items-center gap-3 p-3.5",
            "hover:bg-surface-hover has-checked:border-accent has-focus-visible:ring-2 has-focus-visible:ring-focus has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background",
            "has-disabled:cursor-not-allowed has-disabled:opacity-(--opacity-disabled)",
          )}
        >
          <input
            type="radio"
            name={name ?? fallbackName}
            value={o.value}
            checked={value === o.value}
            disabled={o.disabled}
            onChange={() => onChange(o.value)}
            className="peer sr-only"
          />
          {/* Icon tile, filled with the accent once chosen (as on mobile) */}
          {o.icon && isTile && <span className="flex shrink-0 items-center justify-center">{o.icon}</span>}
          {o.icon && !isTile && (
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-default text-foreground transition-colors peer-checked:bg-accent peer-checked:text-accent-foreground">
              {o.icon}
            </span>
          )}
          <span className={cn("flex min-w-0 flex-col gap-0.5", isTile ? "w-full" : "flex-1")}>
            <span className={cn("truncate font-semibold text-foreground", isTile ? "text-sm" : "text-base")}>{o.label}</span>
            {o.description && <span className="text-sm text-muted">{o.description}</span>}
          </span>
          {isTile ? (
            <span aria-hidden className="absolute top-2 right-2 hidden size-5 items-center justify-center rounded-full bg-accent text-accent-foreground peer-checked:flex">
              <Check size={12} strokeWidth={3} />
            </span>
          ) : (
            <span aria-hidden className="size-5 shrink-0 rounded-full border-2 border-border transition-[border] peer-checked:border-[6px] peer-checked:border-accent" />
          )}
        </label>
      ))}
    </div>
  );
}
