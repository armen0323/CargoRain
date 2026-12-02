import { cn } from "@/helpers/utils/cn";

const SIZES = { sm: "size-4 border-2", md: "size-6 border-2", lg: "size-8 border-[3px]" };

export function Spinner({ size = "md", className }: { size?: keyof typeof SIZES; className?: string }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={cn(
        "inline-block animate-spin rounded-full border-current border-r-transparent text-accent",
        SIZES[size],
        className,
      )}
    />
  );
}
