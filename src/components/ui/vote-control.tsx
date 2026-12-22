import { ArrowDown, ArrowUp } from "lucide-react";
import { tv } from "tailwind-variants";

// One score between an up and a down arrow (forum posts): a single number
// instead of public like and dislike counts. The company's own vote fills its arrow
const voteControlVariants = tv({
  base: "inline-flex h-10 shrink-0 items-center rounded-3xl bg-background p-0.5 text-base font-semibold tabular-nums transition-colors duration-(--duration-fast)",
  variants: { vote: { up: "text-accent-strong", down: "text-danger-soft-foreground", none: "text-foreground" } },
  defaultVariants: { vote: "none" },
});

const arrowVariants = tv({
  base: "flex size-9 items-center justify-center rounded-full outline-none transition-[background-color,color,transform] duration-(--duration-fast) focus-visible:ring-2 focus-visible:ring-focus active:scale-90",
  variants: {
    tone: {
      up: "bg-accent text-accent-foreground hover:bg-accent-hover",
      down: "bg-danger text-danger-foreground hover:bg-danger-hover",
      none: "text-muted hover:bg-default-soft hover:text-foreground",
    },
  },
});

interface VoteControlProps {
  score: number;
  vote: "up" | "down" | null;
  onVote: (vote: "up" | "down") => void;
  upLabel: string;
  downLabel: string;
  // Read before the score, e.g. "Score"
  scoreLabel: string;
  className?: string;
}

export function VoteControl({ score, vote, onVote, upLabel, downLabel, scoreLabel, className }: VoteControlProps) {
  return (
    <div role="group" aria-label={`${scoreLabel}: ${score}`} className={voteControlVariants({ vote: vote ?? "none", className })}>
      <button type="button" aria-pressed={vote === "up"} aria-label={upLabel} onClick={() => onVote("up")} className={arrowVariants({ tone: vote === "up" ? "up" : "none" })}>
        <ArrowUp size={16} aria-hidden />
      </button>
      <span aria-hidden className="min-w-6 text-center">
        {score}
      </span>
      <button
        type="button"
        aria-pressed={vote === "down"}
        aria-label={downLabel}
        onClick={() => onVote("down")}
        className={arrowVariants({ tone: vote === "down" ? "down" : "none" })}
      >
        <ArrowDown size={16} aria-hidden />
      </button>
    </div>
  );
}
