import type { LucideIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "@/helpers/utils/cn";
import { ICON_TONES, IconBadge, type IconTone } from "./icon-badge";

// heroui-native Surface / Card: radius-3xl, p-4, surface shadow (none in dark mode)
export const surfaceVariants = tv({
  base: "rounded-3xl shadow-surface",
  variants: {
    variant: {
      default: "bg-surface text-surface-foreground",
      secondary: "bg-surface-secondary text-surface-secondary-foreground",
      tertiary: "bg-surface-tertiary text-surface-tertiary-foreground",
      transparent: "bg-transparent shadow-none",
      // A tinted card for a caution beside the content (safety tip on a load)
      warning: `${ICON_TONES.orange} shadow-none!`,
      // A company's rating inside its card
      rating: `${ICON_TONES.amber} text-foreground shadow-none`,
      // The accent itself under a page's main action (a load's price and "Call"), deep enough for small text
      accent: "bg-accent-solid text-accent-foreground shadow-none",
      // The accent's soft tint under a group of white fields (Board search)
      tint: "bg-accent-soft text-foreground shadow-none",
      // The paid plan (Account): a night ground with the accent's glow, the same in every theme
      premium:
        "relative isolate overflow-hidden bg-linear-150 from-premium to-premium-deep text-premium-foreground before:absolute before:-top-18 before:-right-18 before:-z-10 before:size-60 before:rounded-full before:bg-accent before:opacity-45 before:blur-[50px]",
      // News waiting (Account's notifications): white with a warm glow from the start
      warm: "bg-surface bg-linear-100 from-warning-soft to-transparent to-75% text-foreground",
      // Something that can't be undone (delete the account)
      danger: "border border-danger/35 bg-surface text-foreground",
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

// A form section's head: a coloured icon, the title and a line on what it is for (Account info)
export function CardIconHeader({ icon, tone, title, hint, aside }: { icon: LucideIcon; tone: IconTone; title: ReactNode; hint?: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <IconBadge icon={icon} tone={tone} size="lg" />
      <div className="flex min-w-0 flex-1 flex-col">
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        {hint && <p className="text-sm text-muted">{hint}</p>}
      </div>
      {aside}
    </div>
  );
}

// `as="h2"` when the card sits right under the page's h1 (headings never skip a level)
export function CardTitle({ className, as: Tag = "h3", ...props }: ComponentProps<"h3"> & { as?: "h2" | "h3" }) {
  return <Tag className={cn("text-lg font-medium text-foreground", className)} {...props} />;
}

export function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("text-base text-muted", className)} {...props} />;
}
