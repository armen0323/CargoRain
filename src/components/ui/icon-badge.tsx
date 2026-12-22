import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { tv } from "tailwind-variants";

// Icon bubble tones from load-board features/account/components/settings-group.tsx.
// The text is the hue mixed with the theme's foreground: darker in light themes,
// lighter in dark ones, so labels on the tint keep 4.5:1 in every theme
export const ICON_TONES = {
  violet: "bg-violet-500/15 text-[color-mix(in_oklab,var(--color-violet-500),var(--color-foreground)_45%)]",
  pink: "bg-pink-500/15 text-[color-mix(in_oklab,var(--color-pink-500),var(--color-foreground)_45%)]",
  blue: "bg-blue-500/15 text-[color-mix(in_oklab,var(--color-blue-500),var(--color-foreground)_45%)]",
  amber: "bg-amber-500/15 text-[color-mix(in_oklab,var(--color-amber-500),var(--color-foreground)_45%)]",
  green: "bg-green-500/15 text-[color-mix(in_oklab,var(--color-green-500),var(--color-foreground)_45%)]",
  teal: "bg-teal-500/15 text-[color-mix(in_oklab,var(--color-teal-500),var(--color-foreground)_45%)]",
  indigo: "bg-indigo-500/15 text-[color-mix(in_oklab,var(--color-indigo-500),var(--color-foreground)_45%)]",
  red: "bg-red-500/15 text-[color-mix(in_oklab,var(--color-red-500),var(--color-foreground)_45%)]",
  orange: "bg-orange-500/15 text-[color-mix(in_oklab,var(--color-orange-500),var(--color-foreground)_45%)]",
  // The accent's own gradient, over the edge of a CoverBand
  gradient: "bg-linear-145 from-accent to-accent-deep text-accent-foreground",
  // The paid plan's crown, solid
  gold: "bg-linear-145 from-gold to-gold-deep text-gold-foreground",
} as const;

// The same tones as a solid fill: the dot beside a topic's name
const TONE_DOTS: Record<keyof typeof ICON_TONES, string> = {
  violet: "bg-violet-500",
  pink: "bg-pink-500",
  blue: "bg-blue-500",
  amber: "bg-amber-500",
  green: "bg-green-500",
  teal: "bg-teal-500",
  indigo: "bg-indigo-500",
  red: "bg-red-500",
  orange: "bg-orange-500",
  gradient: "bg-accent",
  gold: "bg-gold",
};

export type IconTone = keyof typeof ICON_TONES;

const iconBadgeVariants = tv({
  base: "inline-flex shrink-0 items-center justify-center",
  variants: {
    size: { xs: "size-5 rounded-md", sm: "size-7 rounded-lg", md: "size-9 rounded-xl", lg: "size-11 rounded-2xl", xl: "size-18 rounded-3xl" },
  },
  defaultVariants: { size: "md" },
});

const ICON_SIZES = { xs: 12, sm: 14, md: 18, lg: 20, xl: 32 } as const;

// A coloured square with an icon: a category's mark (forum topics). Same tones as SettingsRow
export function IconBadge({ icon: Icon, tone, size = "md", className }: { icon: LucideIcon; tone: IconTone; size?: "xs" | "sm" | "md" | "lg" | "xl"; className?: string }) {
  return (
    <span aria-hidden className={iconBadgeVariants({ size, className: `${ICON_TONES[tone]} ${className ?? ""}` })}>
      <Icon size={ICON_SIZES[size]} />
    </span>
  );
}

// A small coloured dot: a topic's colour inside a filter chip
export function ToneDot({ tone, size = "md" }: { tone: IconTone; size?: "sm" | "md" }) {
  return <span aria-hidden className={`shrink-0 rounded-full ${size === "sm" ? "size-1.5" : "size-2"} ${TONE_DOTS[tone]}`} />;
}

// A tinted pill with a label: a post's topic. With its icon 28px tall, with a dot 24px
export function TonePill({ tone, icon: Icon, children, className }: { tone: IconTone; icon?: LucideIcon; children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex max-w-60 shrink-0 items-center gap-1.5 rounded-3xl px-2.5 font-medium ${Icon ? "h-7 text-sm" : "h-6 text-xs"} ${ICON_TONES[tone]} ${className ?? ""}`}
    >
      {Icon ? <Icon size={14} className="shrink-0" aria-hidden /> : <span aria-hidden className={`size-1.5 shrink-0 rounded-full ${TONE_DOTS[tone]}`} />}
      <span className="truncate">{children}</span>
    </span>
  );
}

// Calm tones for people and companies (no red / orange: they read as warnings)
const NAME_TONES: IconTone[] = ["teal", "violet", "amber", "blue", "pink", "green", "indigo"];

// The same name always gets the same tone, so a company is known by its colour
export function toneFromText(text: string): IconTone {
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.codePointAt(0)!) | 0;
  return NAME_TONES[Math.abs(hash) % NAME_TONES.length];
}
