"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { cn } from "@/helpers/utils/cn";

// lottie-web touches `document`, so it only loads in the browser
const Lottie = dynamic(() => import("lottie-react").then((m) => m.Lottie), { ssr: false });

interface AnimationProps {
  // A Lottie JSON served from /public, e.g. "/empty.json"
  src: string;
  loop?: boolean;
  className?: string;
}

// The load-board Lottie animations (empty state, welcome slides). Decorative,
// so it's hidden from screen readers; the box keeps its size while loading.
export function Animation({ src, loop = false, className }: AnimationProps) {
  const [data, setData] = useState<{ src: string; json: object } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(src)
      .then((r) => r.json())
      .then((json) => !cancelled && setData({ src, json }))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [src]);

  return (
    <div className={cn("size-52", className)} aria-hidden>
      {data?.src === src && <Lottie key={src} src={data.json} autoplay loop={loop} />}
    </div>
  );
}
