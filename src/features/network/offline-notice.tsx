"use client";

import { useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { Alert } from "@/components/ui";

const subscribe = (onChange: () => void) => {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
};

// While the browser has no network (mobile: network/offline-sheet.tsx). Not a
// blocking sheet as on the phone: what's on screen stays readable. React Query
// pauses meanwhile and refetches, and resumes held changes, once back online.
export function OfflineNotice() {
  const { t } = useTranslation();
  const isOffline = useSyncExternalStore(
    subscribe,
    () => !navigator.onLine,
    () => false,
  );
  if (!isOffline) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-(--z-toast) flex justify-center px-4">
      <Alert status="warning" title={t("web.offline.title")} description={t("web.offline.desc")} className="pointer-events-auto w-full max-w-md" />
    </div>
  );
}
