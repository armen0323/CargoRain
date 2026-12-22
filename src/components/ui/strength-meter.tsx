import { cn } from "@/helpers/utils/cn";

const LEVELS = {
  weak: { fill: "bg-danger", text: "text-danger-soft-foreground" },
  medium: { fill: "bg-warning", text: "text-warning-soft-foreground" },
  strong: { fill: "bg-success", text: "text-success-soft-foreground" },
} as const;
export type StrengthLevel = keyof typeof LEVELS;

// How strong a new password is: one segment per rule it meets, in the level's colour, with the level in words
export function StrengthMeter({ value, max, level, label, levelLabel }: { value: number; max: number; level: StrengthLevel; label: string; levelLabel?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-muted">{label}</span>
        <span role="status" className={cn("font-semibold", LEVELS[level].text)}>
          {levelLabel}
        </span>
      </div>
      <div aria-hidden className="flex gap-1.5">
        {Array.from({ length: max }, (_, index) => (
          <span key={index} className={cn("h-1.5 flex-1 rounded-full transition-colors duration-(--duration-normal)", index < value ? LEVELS[level].fill : "bg-default")} />
        ))}
      </div>
    </div>
  );
}
