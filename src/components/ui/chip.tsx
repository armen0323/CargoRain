import type { ComponentProps } from "react";
import { tv, type VariantProps } from "tailwind-variants";

// heroui-native Chip. `soft` is what the app uses for statuses
export const chipVariants = tv({
  base: "inline-flex shrink-0 items-center justify-center gap-1 overflow-hidden font-medium whitespace-nowrap",
  variants: {
    variant: {
      primary: "",
      secondary: "bg-default",
      tertiary: "bg-transparent",
      soft: "",
      outline: "border border-border bg-surface text-foreground",
      surface: "bg-surface text-foreground",
    },
    color: { accent: "", default: "", success: "", warning: "", danger: "", inverse: "" },
    size: {
      sm: "rounded-xl px-2 py-0.5 text-xs",
      md: "rounded-2xl px-3 py-1 text-sm",
      lg: "rounded-3xl px-4 py-1.5 text-base",
      // 36px filter chips in a toolbar (forum topics)
      filter: "h-9 gap-1.5 rounded-3xl px-3.5 text-sm",
      // 40px: one choice that changes the page (a truck's destinations)
      choice: "h-10 gap-2 rounded-3xl pr-3.5 pl-3 text-sm",
    },
    isPressable: {
      true: "cursor-pointer transition-opacity duration-(--duration-fast) hover:opacity-80 active:opacity-70",
    },
  },
  compoundVariants: [
    { variant: "primary", color: "accent", className: "bg-accent text-accent-foreground" },
    { variant: "primary", color: "default", className: "bg-default text-default-foreground" },
    { variant: "primary", color: "success", className: "bg-success text-success-foreground" },
    { variant: "primary", color: "warning", className: "bg-warning text-warning-foreground" },
    { variant: "primary", color: "danger", className: "bg-danger text-danger-foreground" },
    // The selected filter: the page's own ink, so it stands out in every theme
    { variant: ["primary", "outline", "surface"], color: "inverse", className: "border-transparent bg-background-inverse text-background" },
    { variant: "soft", color: "accent", className: "bg-accent-soft text-accent-soft-foreground" },
    { variant: "soft", color: "default", className: "bg-default text-default-foreground" },
    { variant: "soft", color: "success", className: "bg-success-soft text-success-soft-foreground" },
    { variant: "soft", color: "warning", className: "bg-warning-soft text-warning-soft-foreground" },
    { variant: "soft", color: "danger", className: "bg-danger-soft text-danger-soft-foreground" },
    { variant: ["secondary", "tertiary"], color: "accent", className: "text-accent-strong" },
    { variant: ["secondary", "tertiary"], color: "default", className: "text-default-foreground" },
    { variant: ["secondary", "tertiary"], color: "success", className: "text-success" },
    { variant: ["secondary", "tertiary"], color: "warning", className: "text-warning" },
    { variant: ["secondary", "tertiary"], color: "danger", className: "text-danger" },
  ],
  defaultVariants: { variant: "primary", color: "accent", size: "md" },
});

export type ChipColor = NonNullable<VariantProps<typeof chipVariants>["color"]>;

type ChipProps = Omit<ComponentProps<"span">, "color"> &
  Omit<VariantProps<typeof chipVariants>, "isPressable"> & {
    onClick?: () => void;
  };

// A plain label, or a button when `onClick` is given
export function Chip({ className, variant, color, size, onClick, ...props }: ChipProps) {
  const classes = chipVariants({ variant, color, size, isPressable: !!onClick, className });
  if (onClick) {
    return <button type="button" onClick={onClick} className={classes} {...(props as ComponentProps<"button">)} />;
  }
  return <span className={classes} {...props} />;
}
