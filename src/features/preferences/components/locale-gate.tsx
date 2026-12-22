"use client";

import type { ReactNode } from "react";
import { Spinner } from "@/components/ui";
import { useSettingsStore } from "@/store/settings.store";

// Pages open to everyone are prerendered in English, and the chosen language is only known in the
// browser. Waits for it, as the auth guards wait for the session, so the text never disagrees
export function LocaleGate({ children }: { children: ReactNode }) {
  const isReady = useSettingsStore((s) => s.rehydrated);
  if (isReady) return children;
  return (
    <div className="flex min-h-dvh flex-1 items-center justify-center">
      <Spinner size="lg" />
    </div>
  );
}
