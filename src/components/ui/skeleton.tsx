import { cn } from "@/helpers/utils/cn";

// heroui-native Skeleton: muted at 30%, pulsing (the app's list loading state)
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-lg bg-muted/30", className)} />;
}
