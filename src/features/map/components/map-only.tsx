"use client";

import { MapPinOff } from "lucide-react";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { useMapBase } from "@/components/cargo/map-base";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";

// The map on its own, centred on the region the tiles cover (mobile: app/(activity)/map.tsx)
export function MapOnly() {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const { hasFailed } = useMapBase(containerRef, { gestures: "free", zoom: 5 });
  return (
    <PageContainer className="h-[calc(100dvh-3.5rem-var(--mobile-tabbar-height))] lg:h-dvh lg:gap-5 lg:py-6">
      <PageHeader title={t("tabs.map")} />
      <div role="region" aria-label={t("tabs.map")} className="relative isolate min-h-0 flex-1 overflow-hidden rounded-3xl border border-border bg-surface-secondary">
        {hasFailed ? (
          <div className="flex size-full flex-col items-center justify-center gap-3 p-6 text-center">
            <MapPinOff size={20} className="text-muted" aria-hidden />
            <p className="text-sm text-muted">{t("web.mapPage.unavailable")}</p>
          </div>
        ) : (
          <div ref={containerRef} className="size-full" />
        )}
      </div>
    </PageContainer>
  );
}
