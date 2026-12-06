import { cn } from "@/helpers/utils/cn";
import { FormGrid } from "./field";
import { Card } from "./surface";

// heroui-native Skeleton: muted at 30%, pulsing (the app's list loading state)
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-lg bg-muted/30", className)} />;
}

// A labelled field's placeholder: label over a field-height bar
export function FieldSkeleton({ isMultiline, className }: { isMultiline?: boolean; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2", className)} aria-hidden>
      <Skeleton className="h-4 w-28" />
      <Skeleton className={cn("w-full rounded-field", isMultiline ? "h-28" : "h-12")} />
    </div>
  );
}

// A settings form card while its data loads: the card title and its fields in
// the same FormGrid as the loaded form, so nothing moves when it arrives
export function FormCardSkeleton({ fields, columns = 2, hasTextArea }: { fields: number; columns?: 2 | 3; hasTextArea?: boolean }) {
  return (
    <Card className="flex flex-col gap-5" aria-hidden>
      <Skeleton className="h-6 w-40" />
      <FormGrid columns={columns}>
        {Array.from({ length: fields }, (_, i) => (
          <FieldSkeleton key={i} />
        ))}
        {hasTextArea && <FieldSkeleton isMultiline className="col-span-full" />}
      </FormGrid>
    </Card>
  );
}
