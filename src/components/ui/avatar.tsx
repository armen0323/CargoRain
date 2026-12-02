/* eslint-disable @next/next/no-img-element -- avatars are remote, arbitrary-size images */
import { tv, type VariantProps } from "tailwind-variants";
import { getInitials } from "@/helpers/utils/initials";

// heroui-native Avatar (`variant="soft"` with initials is the app's company/member avatar)
const avatarVariants = tv({
  base: "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-medium",
  variants: {
    size: { sm: "size-10 text-xs", md: "size-12 text-sm", lg: "size-16 text-base", xl: "size-20 text-xl" },
    color: {
      default: "bg-default text-default-soft-foreground",
      accent: "bg-accent-soft text-accent-soft-foreground",
      success: "bg-success-soft text-success-soft-foreground",
      warning: "bg-warning-soft text-warning-soft-foreground",
      danger: "bg-danger-soft text-danger-soft-foreground",
    },
  },
  defaultVariants: { size: "md", color: "accent" },
});

type AvatarProps = VariantProps<typeof avatarVariants> & {
  name: string;
  src?: string | null;
  className?: string;
};

export function Avatar({ name, src, size, color, className }: AvatarProps) {
  return (
    <span className={avatarVariants({ size, color, className })} title={name}>
      {src ? (
        <img src={src} alt={name} className="size-full object-cover" />
      ) : (
        <span aria-hidden>{getInitials(name)}</span>
      )}
      {!src && <span className="sr-only">{name}</span>}
    </span>
  );
}
