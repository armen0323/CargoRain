import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";

type CheckboxProps = Omit<ComponentProps<"input">, "type"> & { label?: ReactNode };

// heroui-native Checkbox: 24px, radius-lg, accent fill when checked
export function Checkbox({ label, className, ...props }: CheckboxProps) {
  return (
    <label className={cn("inline-flex cursor-pointer items-center gap-3 text-base has-disabled:cursor-not-allowed has-disabled:opacity-(--opacity-disabled)", className)}>
      <span className="relative inline-flex size-6 shrink-0">
        <input
          type="checkbox"
          className="peer size-6 cursor-pointer appearance-none rounded-lg bg-field shadow-field transition-colors checked:bg-accent aria-invalid:ring-1 aria-invalid:ring-danger disabled:cursor-not-allowed"
          {...props}
        />
        <Check aria-hidden strokeWidth={3} className="pointer-events-none absolute inset-1 size-4 text-accent-foreground opacity-0 peer-checked:opacity-100" />
      </span>
      {label}
    </label>
  );
}
