"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";

// lottie-web touches `document`, so it only loads in the browser
const Lottie = dynamic(() => import("lottie-react").then((m) => m.Lottie), { ssr: false });

interface EmptyStateProps {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}

// Every list needs an empty state: the shared "empty" animation (load-board
// assets/animations/empty.json, served from /empty.json) with a title and hint
export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  const [animation, setAnimation] = useState<object | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/empty.json")
      .then((r) => r.json())
      .then((data) => !cancelled && setAnimation(data))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className={cn("flex flex-col items-center justify-center px-4 py-10 text-center", className)}>
      <div className="size-52" aria-hidden>
        {animation && <Lottie src={animation} autoplay loop={false} />}
      </div>
      <p className="-mt-6 text-lg font-medium text-foreground">{title}</p>
      {description && <p className="mt-2 max-w-(--reading-max-width) text-sm text-muted">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
