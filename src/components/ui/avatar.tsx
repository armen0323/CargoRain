/* eslint-disable @next/next/no-img-element -- avatars are remote, arbitrary-size images */
import { tv, type VariantProps } from "tailwind-variants";
import { getInitials } from "@/helpers/utils/initials";
import { ICON_TONES, type IconTone } from "./icon-badge";

// heroui-native Avatar (`variant="soft"` with initials is the app's company/member avatar)
const avatarVariants = tv({
  base: "relative inline-flex shrink-0 items-center justify-center overflow-hidden font-medium",
  variants: {
    size: {
      "2xs": "size-6 text-[10px]",
      xs: "size-8 text-[11px]",
      sm: "size-10 text-xs",
      post: "size-11 text-sm",
      md: "size-12 text-sm",
      card: "size-13 text-base",
      lg: "size-16 text-base",
      xl: "size-20 text-xl",
      // A company's mark at the head of its page
      // The same in a page's narrower head (the company's lists)
      band: "size-14 text-xl font-bold md:size-15 tall:size-20 tall:text-2xl",
      hero: "size-16 text-xl font-bold md:size-18 md:text-2xl tall:size-22",
      // Over the edge of a CoverBand, cut out of it by a border in the card's colour
      cover: "size-28 border-5 border-surface text-4xl font-bold max-sm:size-22 max-sm:text-3xl",
    },
    // square: a company beside its people (load page)
    shape: { round: "rounded-full", square: "rounded-2xl" },
    color: {
      default: "bg-default text-default-soft-foreground",
      accent: "bg-accent-soft text-accent-soft-foreground",
      solid: "bg-accent-solid text-accent-foreground",
      gradient: "bg-linear-145 from-accent to-accent-deep text-accent-foreground",
      success: "bg-success-soft text-success-soft-foreground",
      warning: "bg-warning-soft text-warning-soft-foreground",
      danger: "bg-danger-soft text-danger-soft-foreground",
    },
  },
  compoundVariants: [
    { size: "band", shape: "square", className: "rounded-2xl tall:rounded-3xl" },
    { size: "hero", shape: "square", className: "rounded-3xl" },
    { size: "cover", shape: "square", className: "rounded-4xl max-sm:rounded-3xl" },
  ],
  defaultVariants: { size: "md", shape: "round", color: "accent" },
});

type AvatarProps = VariantProps<typeof avatarVariants> & {
  name: string;
  src?: string | null;
  // A palette tone in place of `color` (forum: each company its own, from toneFromText)
  tone?: IconTone;
  className?: string;
};

export function Avatar({ name, src, size, shape, color, tone, className }: AvatarProps) {
  return (
    <span className={avatarVariants({ size, shape, color, className: tone ? `${ICON_TONES[tone]} ${className ?? ""}` : className })} title={name}>
      {src ? <img src={src} alt={name} className="size-full object-cover" /> : <span aria-hidden>{getInitials(name)}</span>}
      {!src && <span className="sr-only">{name}</span>}
    </span>
  );
}
