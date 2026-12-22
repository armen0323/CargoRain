import { cn } from "@/helpers/utils/cn";

// "from ●- - -● to" in a grey pill, with the Board's route marks: a route inside a text
// item (a notification). Phones stretch it over the card, wider screens fit it to the names
export function RoutePill({ from, to, className }: { from: string; to: string; className?: string }) {
  return (
    <span className={cn("flex w-full items-center gap-2 rounded-2xl bg-background-secondary px-3 py-2 text-sm font-semibold text-foreground sm:w-fit sm:max-w-full", className)}>
      <span aria-hidden className="size-2 shrink-0 rounded-full border-2 border-accent" />
      <span className="truncate">{from}</span>
      <span aria-hidden className="h-0 min-w-3 flex-1 border-t-2 border-dashed border-border-secondary sm:w-14 sm:flex-none" />
      <span className="sr-only">→</span>
      <span aria-hidden className="size-2 shrink-0 rounded-full bg-success" />
      <span className="truncate">{to}</span>
    </span>
  );
}
