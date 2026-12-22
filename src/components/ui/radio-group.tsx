import { Check } from "lucide-react";
import { useId, type ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";

export interface RadioOption<T extends string> {
  value: T;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  // A button of its own inside the card (row layout), e.g. "About this type". It doesn't choose the option
  action?: ReactNode;
  disabled?: boolean;
}

interface RadioGroupProps<T extends string> {
  value: T | null;
  onChange: (value: T) => void;
  options: RadioOption<T>[];
  name?: string;
  // row: icon · label · radio dot, for choices with a description (company type);
  // tile: icon over the label with a check badge, for short labels in a narrow grid (theme)
  // preview: a picture (`icon`) over the label with a radio check beside it (theme)
  layout?: "row" | "tile" | "preview";
  // A hairline in place of the shadow: cards inside a white card (payment terms)
  isOutlined?: boolean;
  "aria-label"?: string;
  className?: string;
}

// One choice out of a few, shown as cards (sign-up company type: carrier /
// customer / both). Native radios, so arrow keys and forms work as usual.
export function RadioGroup<T extends string>({ value, onChange, options, name, layout = "row", isOutlined, className, ...aria }: RadioGroupProps<T>) {
  const fallbackName = useId();
  const isTile = layout === "tile";
  const isPreview = layout === "preview";
  return (
    <div role="radiogroup" aria-label={aria["aria-label"]} className={cn("grid grid-cols-1 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]", className)}>
      {options.map((o) => (
        <label
          key={o.value}
          className={cn(
            "relative flex min-w-0 cursor-pointer rounded-3xl border-2 bg-surface transition-colors duration-(--duration-fast)",
            isPreview ? "flex-col gap-2.5 border-border p-2 pb-3" : isOutlined ? "border-border" : "border-transparent shadow-surface",
            isTile && "flex-col items-center gap-2 px-3 pt-4 pb-3 text-center",
            layout === "row" && "items-center gap-3 p-3.5",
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
          {isPreview && o.icon}
          {o.icon && layout === "row" && (
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-default text-foreground transition-colors peer-checked:bg-accent peer-checked:text-accent-foreground">
              {o.icon}
            </span>
          )}
          <span className={cn("flex min-w-0 flex-col gap-0.5", isPreview ? "px-1 pr-7" : isTile ? "w-full" : "flex-1")}>
            <span className={cn("font-semibold wrap-break-word text-foreground", isTile ? "text-sm leading-snug" : "text-base")}>{o.label}</span>
            {o.description && <span className="text-sm text-muted">{o.description}</span>}
          </span>
          {layout === "row" && o.action}
          {isPreview ? (
            <span
              aria-hidden
              className="absolute right-3 bottom-3 flex size-5 items-center justify-center rounded-full border-2 border-border text-transparent peer-checked:border-accent peer-checked:bg-accent peer-checked:text-accent-foreground"
            >
              <Check size={12} strokeWidth={3} />
            </span>
          ) : isTile ? (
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
