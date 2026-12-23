import { ChevronDown } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";
import { tv } from "tailwind-variants";
import { cn } from "@/helpers/utils/cn";

// heroui-native Input / TextField: 48px min height, radius-field (radius × 1.75),
// no border by default, field shadow. Web adds hover and a focus ring.
export const fieldVariants = tv({
  base: [
    "w-full min-h-12 rounded-field border-(length:--field-border-width) border-field-border bg-field px-3",
    "text-base text-field-foreground shadow-field placeholder:text-field-placeholder",
    "transition-[background-color,box-shadow] duration-(--duration-fast)",
    "hover:bg-field-hover focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-focus",
    "disabled:cursor-not-allowed disabled:opacity-(--opacity-disabled)",
    "aria-invalid:ring-2 aria-invalid:ring-danger",
  ],
  variants: {
    // ghost: no fill or shadow, for fields grouped inside one surface (Board toolbar). They
    // touch its edges, so the ring is drawn inside and the corners follow the surface's own
    // soft: the page's ground in a hairline, for fields inside a white card (Account info)
    variant: {
      primary: "",
      soft: "border border-border bg-background shadow-none hover:bg-background-secondary",
      secondary: "bg-default shadow-none",
      ghost: "min-h-10 rounded-3xl! ring-inset border-transparent bg-transparent shadow-none hover:bg-default-soft",
    },
  },
  defaultVariants: { variant: "primary" },
});

export function Label({ className, ...props }: ComponentProps<"label">) {
  return <label className={cn("px-1.5 text-base font-medium text-foreground", className)} {...props} />;
}

export function Description({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("px-1.5 text-sm text-muted", className)} {...props} />;
}

export function FieldError({ className, ...props }: ComponentProps<"p">) {
  return <p role="alert" className={cn("px-1.5 text-sm text-danger", className)} {...props} />;
}

type InputProps = ComponentProps<"input"> & { variant?: "primary" | "secondary" | "soft" };
export function Input({ className, variant, ...props }: InputProps) {
  return <input className={fieldVariants({ variant, className })} {...props} />;
}

type TextAreaProps = ComponentProps<"textarea"> & { variant?: "primary" | "secondary" | "soft" };
export function TextArea({ className, variant, ...props }: TextAreaProps) {
  return <textarea className={fieldVariants({ variant, className: cn("min-h-24 py-3", className) })} {...props} />;
}

type NativeSelectProps = ComponentProps<"select"> & { variant?: "primary" | "secondary" };
// Native <select> styled as a field. Prefer `Select` (custom listbox); this one
// is for very long lists or places where the OS picker is better (mobile web)
export function NativeSelect({ className, variant, children, ...props }: NativeSelectProps) {
  return (
    <div className="relative">
      <select className={fieldVariants({ variant, className: cn("appearance-none pr-10", className) })} {...props}>
        {children}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" />
    </div>
  );
}

interface TextFieldProps {
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  isRequired?: boolean;
  className?: string;
  // Receives the generated id and aria props for the control
  children: (control: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string }) => ReactNode;
}

// Label + control + description/error, wired for accessibility (heroui-native TextField)
export function TextField({ label, description, error, isRequired, className, children }: TextFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  return (
    <div data-slot="field" className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <Label htmlFor={id}>
          {label}
          {isRequired && <span className="ml-0.5 text-danger">*</span>}
        </Label>
      )}
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error || description ? hintId : undefined,
      })}
      {error ? (
        <FieldError id={hintId} data-slot="hint">
          {error}
        </FieldError>
      ) : description ? (
        <Description id={hintId} data-slot="hint">
          {description}
        </Description>
      ) : null}
    </div>
  );
}

// Columns follow the space the grid gets, not the screen (container queries):
// in the narrow sign-up column fields stack, in a wide card they sit side by
// side. 2 columns from 36rem, so a column (≥ 17.5rem) fits long labels such
// as "Ընկերության գրանցման համար" and their errors on one line.
// 3 columns only from 56rem, so a phone field (dial-code menu + number) keeps room to type.
// "short": 2 columns already from 24rem, for short labels only (city + postal code)
const FORM_GRID_COLUMNS = { short: "@sm:grid-cols-2", 2: "@xl:grid-cols-2", 3: "@xl:grid-cols-2 @4xl:grid-cols-3" } as const;

// Fields side by side (city + postal code, weight + volume). Inputs in a row
// stay aligned even when a label wraps or a field shows an error: see
// .form-grid in styles/base.css. Children should be TextFields; give a field
// `col-span-full` to take a whole row.
export function FormGrid({ columns = 2, className, ...props }: ComponentProps<"div"> & { columns?: keyof typeof FORM_GRID_COLUMNS }) {
  return (
    <div className={cn("@container", className)}>
      <div className={cn("form-grid grid-cols-1", FORM_GRID_COLUMNS[columns])} {...props} />
    </div>
  );
}
