import { cn } from "@/helpers/utils/cn";

interface StepProgressProps {
  // Zero-based current step
  step: number;
  total: number;
  className?: string;
}

// Multi-step forms (sign-up, post a load, post a truck): one segment per step,
// filled up to and including the current one (mobile: signup/step-progress.tsx)
export function StepProgress({ step, total, className }: StepProgressProps) {
  return (
    <div role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1} className={cn("flex gap-2", className)}>
      {Array.from({ length: total }, (_, index) => (
        <div key={index} className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted/20">
          <div className={cn("h-full rounded-full bg-accent transition-[width] duration-(--duration-slow) ease-out", index <= step ? "w-full" : "w-0")} />
        </div>
      ))}
    </div>
  );
}
