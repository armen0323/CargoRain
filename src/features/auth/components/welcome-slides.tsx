"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Animation } from "@/components/ui";
import { cn } from "@/helpers/utils/cn";

// Copy lives under `auth.welcomeSlides.<id>` (mobile: src/app/index.tsx)
const SLIDES = [
  { id: "smart", animation: "/welcome-3.json" },
  { id: "freight", animation: "/welcome-2.json" },
  { id: "truck", animation: "/welcome-1.json" },
] as const;

const AUTOPLAY_MS = 8000;

// Welcome carousel: animation, title and pitch, autoplaying and looping.
// Used on the welcome page and the brand panel of the auth screens.
export function WelcomeSlides({ className }: { className?: string }) {
  const { t } = useTranslation();
  const [page, setPage] = useState(0);
  const slide = SLIDES[page];

  // A manual pick restarts the wait since `page` changes
  useEffect(() => {
    const timer = setTimeout(() => setPage((p) => (p + 1) % SLIDES.length), AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [page]);

  return (
    <section aria-roledescription="carousel" className={cn("flex flex-col items-center gap-6 text-center", className)}>
      <Animation src={slide.animation} loop className="size-64 xl:size-80" />
      <div key={slide.id} aria-live="polite" className="flex min-h-36 max-w-md animate-popover-in flex-col gap-3">
        <h2 className="text-2xl font-semibold whitespace-pre-line text-foreground">{t(`auth.welcomeSlides.${slide.id}.title`)}</h2>
        <p className="text-base text-muted">{t(`auth.welcomeSlides.${slide.id}.subtitle`)}</p>
      </div>
      <div className="flex gap-2">
        {SLIDES.map((s, index) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setPage(index)}
            aria-label={`${index + 1} / ${SLIDES.length}`}
            aria-current={index === page}
            className={cn(
              "h-2 rounded-full transition-[width,background-color] duration-(--duration-slow)",
              index === page ? "w-6 bg-accent" : "w-2 bg-muted/40 hover:bg-muted/60",
            )}
          />
        ))}
      </div>
    </section>
  );
}
