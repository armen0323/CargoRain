import { Star } from "lucide-react";
import { cn } from "@/helpers/utils/cn";

// 1–5 stars in the warning color (load-board review-card.tsx)
export function RatingStars({ rating, size = 14, className }: { rating: number; size?: number; className?: string }) {
  return (
    <span className={cn("inline-flex gap-0.5 text-warning", className)} role="img" aria-label={`${rating} / 5`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star key={index} size={size} fill={index < Math.round(rating) ? "currentColor" : "none"} aria-hidden />
      ))}
    </span>
  );
}
