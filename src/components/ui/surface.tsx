import type { ComponentProps } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "@/helpers/utils/cn";

// heroui-native Surface / Card: radius-3xl, p-4, surface shadow (none in dark mode)
export const surfaceVariants = tv({
  base: "rounded-3xl shadow-surface",
  variants: {
    variant: {
      default: "bg-surface text-surface-foreground",
      secondary: "bg-surface-secondary text-surface-secondary-foreground",
      tertiary: "bg-surface-tertiary text-surface-tertiary-foreground",
      transparent: "bg-transparent shadow-none",
    },
    padding: { none: "p-0", sm: "p-3", md: "p-4", lg: "p-5" },
    // Web: cards that open something get a hover lift
    interactive: {
      true: "transition-[background-color,box-shadow] duration-(--duration-normal) hover:bg-surface-hover focus-within:ring-2 focus-within:ring-focus/40",
    },
  },
  defaultVariants: { variant: "default", padding: "md" },
});

export type SurfaceProps = ComponentProps<"div"> & VariantProps<typeof surfaceVariants>;

export function Surface({ className, variant, padding, interactive, ...props }: SurfaceProps) {
  return <div className={surfaceVariants({ variant, padding, interactive, className })} {...props} />;
}

export const Card = Surface;

export function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-col items-start gap-1", className)} {...props} />;
}

// `as="h2"` when the card sits right under the page's h1 (headings never skip a level)
export function CardTitle({ className, as: Tag = "h3", ...props }: ComponentProps<"h3"> & { as?: "h2" | "h3" }) {
  return <Tag className={cn("text-lg font-medium text-foreground", className)} {...props} />;
}

export function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("text-base text-muted", className)} {...props} />;
}
