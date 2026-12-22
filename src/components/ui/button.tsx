import Link from "next/link";
import type { ComponentProps } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { Spinner } from "./spinner";

// heroui-native Button: pill-shaped, 40/48/56px tall, scale-down on press.
// Web adds hover and keyboard focus states, and a compact 32px `xs` for icon
// actions inside cards and table rows.
export const buttonVariants = tv({
  base: [
    "relative inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap font-medium",
    "transition-[background-color,color,transform,opacity] duration-(--duration-fast) ease-out",
    "active:scale-[0.985] disabled:pointer-events-none disabled:opacity-(--opacity-disabled)",
    "aria-disabled:pointer-events-none aria-disabled:opacity-(--opacity-disabled)",
  ],
  variants: {
    variant: {
      primary: "bg-accent text-accent-foreground hover:bg-accent-hover",
      secondary: "bg-default text-accent-soft-foreground hover:bg-default-hover",
      tertiary: "bg-default text-default-foreground hover:bg-default-hover",
      outline: "border border-border bg-transparent text-default-foreground hover:bg-default-soft",
      ghost: "bg-transparent text-default-foreground hover:bg-default-soft",
      "ghost-accent": "bg-transparent text-accent-strong hover:bg-accent-soft",
      "accent-soft": "bg-accent-soft text-accent-soft-foreground hover:bg-accent-soft-hover",
      // The page's own ground on a white card: a calm action beside VoteControl (a post's replies)
      quiet: "bg-background text-foreground hover:bg-default-soft",
      // White on a tinted surface (Board search's Filters)
      surface: "bg-surface text-default-foreground shadow-surface hover:bg-surface-hover",
      // The text colour of the tinted card it sits on (forum safety tip)
      inherit: "bg-transparent text-current hover:bg-current/10",
      // On Surface variant="accent": the inverted main action, and the quieter ones beside it
      "on-accent": "bg-accent-foreground text-accent-solid hover:bg-accent-foreground/90",
      "on-accent-soft": "bg-accent-foreground/15 text-accent-foreground hover:bg-accent-foreground/25",
      // On Surface variant="premium"
      "on-premium": "bg-premium-foreground text-premium-deep hover:bg-premium-foreground/90",
      danger: "bg-danger text-danger-foreground hover:bg-danger-hover",
      "danger-soft": "bg-danger-soft text-danger-soft-foreground hover:bg-danger-soft-hover",
    },
    size: {
      xs: "h-8 gap-1 rounded-3xl px-3 text-sm",
      sm: "h-10 gap-1.5 rounded-3xl px-3.5 text-sm",
      md: "h-12 gap-2 rounded-3xl px-4 text-base",
      lg: "h-14 gap-2.5 rounded-4xl px-5 text-lg",
    },
    isIconOnly: { true: "aspect-square px-0" },
    fullWidth: { true: "w-full" },
  },
  defaultVariants: { variant: "primary", size: "md" },
});

type ButtonVariantProps = VariantProps<typeof buttonVariants>;

export interface ButtonProps extends ComponentProps<"button">, ButtonVariantProps {
  isLoading?: boolean;
}

export function Button({ className, variant, size, isIconOnly, fullWidth, isLoading, disabled, children, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={buttonVariants({ variant, size, isIconOnly, fullWidth, className })}
      {...props}
    >
      {isLoading ? <Spinner size="sm" className="text-current" /> : children}
    </button>
  );
}

export interface ButtonLinkProps extends ComponentProps<typeof Link>, ButtonVariantProps {}

// A link that looks like a Button (mobile: `<Link asChild><Button/></Link>`)
export function ButtonLink({ className, variant, size, isIconOnly, fullWidth, ...props }: ButtonLinkProps) {
  return <Link className={buttonVariants({ variant, size, isIconOnly, fullWidth, className })} {...props} />;
}
