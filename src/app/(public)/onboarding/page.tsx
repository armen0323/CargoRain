"use client";

import { ArrowRight, MapPinned, Package, Route, Truck, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, ButtonLink, StepProgress } from "@/components/ui";
import { useDocumentTitle } from "@/helpers/hooks/useDocumentTitle";

// Copy lives under `onboarding.slides.<id>`; the code reads like a route reference
// and doubles as a page marker (mobile: features/onboarding/components/slides.tsx)
const SLIDES: { id: string; code: string; icon: LucideIcon }[] = [
  { id: "welcome", code: "RTE-00", icon: Route },
  { id: "shippers", code: "RTE-01", icon: Package },
  { id: "carriers", code: "RTE-02", icon: Truck },
  { id: "trust", code: "RTE-03", icon: MapPinned },
];

const NEXT_ROUTE = "/preferences";

// Mobile: app/(public)/onboarding.tsx. First-run pitch → preferences → sign-up.
export default function OnboardingPage() {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;
  const Icon = slide.icon;
  useDocumentTitle(t("onboarding.getStarted"));

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-10 px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between gap-4">
        <StepProgress step={index} total={SLIDES.length} className="flex-1" />
        <Link href={NEXT_ROUTE} className={isLast ? "invisible" : "text-sm font-medium text-muted hover:text-foreground"}>
          {t("onboarding.skip")}
        </Link>
      </div>

      <section key={slide.id} aria-live="polite" className="flex flex-1 animate-popover-in flex-col justify-center gap-6">
        <span className="flex size-20 items-center justify-center rounded-3xl bg-accent-soft text-accent-strong">
          <Icon size={36} aria-hidden />
        </span>
        <p className="text-xs font-medium tracking-wide text-muted uppercase tabular-nums">{slide.code}</p>
        <h1 className="text-2xl font-semibold whitespace-pre-line text-foreground sm:text-3xl">{t(`onboarding.slides.${slide.id}.title`)}</h1>
        <p className="text-base text-muted">{t(`onboarding.slides.${slide.id}.subtitle`)}</p>
      </section>

      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" onClick={() => setIndex(index - 1)} className={index === 0 ? "invisible" : undefined}>
          {t("common.back")}
        </Button>
        {isLast ? (
          <ButtonLink href={NEXT_ROUTE} size="lg">
            {t("onboarding.getStarted")}
          </ButtonLink>
        ) : (
          <Button size="lg" onClick={() => setIndex(index + 1)}>
            {t("common.next")} <ArrowRight size={18} aria-hidden />
          </Button>
        )}
      </div>
    </main>
  );
}
