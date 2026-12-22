import type { ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";

const RouteMotif = () => (
  <>
    <path d="M480 128C590 128 580 52 690 56S790 132 905 74" strokeWidth="4" strokeLinecap="round" strokeDasharray="2 12" opacity=".9" />
    <circle cx="480" cy="128" r="9" fill="currentColor" stroke="none" />
    <circle cx="480" cy="128" r="17" opacity=".4" strokeWidth="3" />
    <path d="M905 78c-13-15-19-22-19-31a19 19 0 0 1 38 0c0 9-6 16-19 31z" fill="currentColor" stroke="none" />
    <circle cx="905" cy="48" r="7" className="fill-accent" stroke="none" />
    <g transform="translate(716 60)" stroke="none">
      <rect width="62" height="34" rx="6" fill="currentColor" />
      <path d="M66 10h15l11 12v12H66z" fill="currentColor" opacity=".8" />
      <circle cx="17" cy="37" r="8" className="fill-accent-deep" stroke="currentColor" strokeWidth="3" />
      <circle cx="74" cy="37" r="8" className="fill-accent-deep" stroke="currentColor" strokeWidth="3" />
    </g>
  </>
);

const ShieldMotif = () => (
  <>
    <circle cx="850" cy="84" r="66" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" opacity=".6" />
    <path d="M850 32l42 15v32c0 27-17 46-42 57-25-11-42-30-42-57V47z" fill="currentColor" stroke="none" />
    <rect x="833" y="78" width="34" height="27" rx="6" className="fill-accent" stroke="none" />
    <path d="M840 78v-8a10 10 0 0 1 20 0v8" className="stroke-accent" strokeWidth="5" />
    <rect x="642" y="62" width="130" height="44" rx="22" fill="currentColor" opacity=".18" stroke="none" />
    {[667, 687, 707, 727, 747].map((x) => (
      <circle key={x} cx={x} cy="84" r="6" fill="currentColor" stroke="none" />
    ))}
  </>
);

// The decorated band over a company's head card (Account): map lines, a dotted route and a truck on
// the accent's gradient. Drawn from the theme's accent, so every theme gets its own.
// `motif="shield"`: a shield with a lock and a masked password in place of the route (Change password)
export function CoverBand({ motif = "route", className }: { motif?: "route" | "shield"; className?: string }) {
  return (
    <div aria-hidden className={cn("h-42 overflow-hidden bg-linear-115 from-accent-deep via-accent via-60% to-accent-light text-accent-foreground max-sm:h-30", className)}>
      <svg viewBox="0 0 1000 168" preserveAspectRatio="xMaxYMid slice" fill="none" stroke="currentColor" className="size-full">
        <path
          opacity=".13"
          strokeWidth="1.5"
          d="M0 40Q250 0 500 50T1000 30M0 80Q250 40 500 90T1000 70M0 120Q250 80 500 130T1000 110M0 160Q250 120 500 170T1000 150M620 0Q590 90 660 168M760 0Q730 90 800 168M900 0Q870 90 940 168"
        />
        {motif === "shield" ? <ShieldMotif /> : <RouteMotif />}
      </svg>
    </div>
  );
}

// The site in miniature, painted with a skin's accent: what choosing that skin will look like.
// The grounds are the current theme's, so it follows light and dark
export function ThemePreview({ swatch, className }: { swatch: string; className?: string }) {
  const block = (extra: string): ReactNode => <span className={cn("block rounded-sm", extra)} />;
  return (
    <span
      aria-hidden
      style={{ "--swatch": swatch } as React.CSSProperties}
      className={cn("flex h-26 w-full gap-1.5 overflow-hidden rounded-2xl bg-background p-2 max-sm:h-20", className)}
    >
      <span className="flex w-1/5 flex-col gap-1.5 rounded-lg bg-surface p-1.5">
        {block("h-2 bg-(--swatch)")}
        {block("h-1 bg-border")}
        {block("h-1 bg-border")}
        {block("h-1 bg-border")}
      </span>
      <span className="flex flex-1 flex-col gap-1.5">
        {block("flex-[1.2] bg-linear-110 from-[color-mix(in_oklab,var(--swatch)_78%,var(--accent-shade))] to-(--swatch)")}
        <span className="flex flex-1 gap-1.5">
          {block("flex-1 bg-surface")}
          {block("flex-1 bg-[color-mix(in_oklab,var(--swatch)_28%,var(--surface))]")}
        </span>
        {block("h-3 w-2/5 rounded-full bg-(--swatch)")}
      </span>
    </span>
  );
}
