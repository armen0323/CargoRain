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
