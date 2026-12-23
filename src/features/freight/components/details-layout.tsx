"use client";

import { Check, MessageCircle, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card, FactGrid, IconBadge, Skeleton, Surface } from "@/components/ui";
import { cn } from "@/helpers/utils/cn";
import { FEATURES } from "@/consts/features";

// What the load's and the truck's details pages share

// From md the page is at least as tall as the screen, and its grid fills it: the map and the
// cards grow, so nothing is left blank under them and a desktop has nothing to scroll.
// xl: the route and the facts | the price and the poster. Below it the second part goes under
export const columns =
  "grid grid-cols-1 gap-4 md:flex-1 md:grid-rows-[1fr_auto] xl:grid-cols-[minmax(0,1fr)_20rem] xl:grid-rows-1 min-[88rem]:grid-cols-[minmax(0,1fr)_21.5rem] 2xl:grid-cols-[minmax(0,1fr)_24rem]";
export const mapSize = "h-52 rounded-2xl border-0 md:h-auto md:min-h-64 md:flex-1";
export const pageSpacing = "gap-4 lg:py-5";

// Mirrors the loaded page
export function DetailsSkeleton() {
  return (
    <div className={columns} aria-busy>
      <div className="flex min-w-0 flex-col gap-4" aria-hidden>
        <Surface variant="tint" padding="none" className="flex flex-col p-2 md:flex-1">
          <div className="flex flex-col gap-4 px-3 pt-2 pb-4 sm:flex-row sm:justify-between">
            {[0, 1].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="size-11 rounded-full" />
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-6 w-40" />
                  <Skeleton className="h-4 w-28" />
                </div>
              </div>
            ))}
          </div>
          <Skeleton className={mapSize} />
        </Surface>
        <FactGrid>
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-15 rounded-2xl" />
          ))}
        </FactGrid>
      </div>
      <div className="flex min-w-0 flex-col gap-4" aria-hidden>
        <Skeleton className="h-52 rounded-3xl max-md:hidden" />
        <Skeleton className="min-h-72 flex-1 rounded-3xl" />
      </div>
    </div>
  );
}

export function PostComment({ comment }: { comment: string }) {
  const { t } = useTranslation();
  return (
    <Card className="flex items-start gap-3 border border-border/60">
      <IconBadge icon={MessageCircle} tone="pink" />
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="text-xs text-muted">{t("load.comment")}</h2>
        <p className="max-w-(--reading-max-width) text-base wrap-break-word whitespace-pre-line text-foreground">{comment}</p>
      </div>
    </Card>
  );
}

// One sentence, or three tips where the screen is tall enough for them
export function SafetyTip({ className }: { className?: string }) {
  const { t } = useTranslation();
  if (!FEATURES.safetyTips) return null;
  return (
    <Card variant="warning" padding="lg" className={cn("flex flex-col gap-1 xl:py-3.5 tall:gap-3 tall:py-5", className)}>
      <h2 className="flex items-center gap-2 text-base font-semibold">
        <ShieldCheck size={20} aria-hidden />
        {t("forum.safetyTitle")}
      </h2>
      <p className="text-sm text-foreground tall:hidden">{t("web.loadPage.safety")}</p>
      <ul className="hidden flex-1 flex-col justify-evenly gap-2.5 text-sm tall:flex">
        {(["safetyProfile", "safetyTerms", "safetyPrepay"] as const).map((key) => (
          <li key={key} className="flex items-start gap-2.5">
            <Check size={18} className="shrink-0" aria-hidden />
            <span className="text-foreground">{t(`web.loadPage.${key}`)}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
