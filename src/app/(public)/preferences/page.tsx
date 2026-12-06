"use client";

import { Bell, BellRing } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, Card } from "@/components/ui";
import { LanguagePicker } from "@/features/preferences/components/language-picker";
import { useDocumentTitle } from "@/helpers/hooks/useDocumentTitle";
import { useSettingsStore, type NotificationStatus } from "@/store/settings.store";

const NEXT_ROUTE = "/signup";

// Mobile: app/(public)/preferences.tsx. Language (applies instantly) and alerts,
// here through the browser's Notification permission.
export default function PreferencesPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const locale = useSettingsStore((s) => s.locale);
  const setLocale = useSettingsStore((s) => s.setLocale);
  const notificationStatus = useSettingsStore((s) => s.notificationStatus);
  const setNotificationStatus = useSettingsStore((s) => s.setNotificationStatus);
  const setOnboardingCompleted = useSettingsStore((s) => s.setOnboardingCompleted);
  const [isRequesting, setIsRequesting] = useState(false);
  useDocumentTitle(t("preferences.title"));

  const requestNotifications = async () => {
    if (notificationStatus === "granted" || isRequesting) return;
    if (!("Notification" in window)) return setNotificationStatus("unavailable");
    setIsRequesting(true);
    try {
      const result = await Notification.requestPermission();
      setNotificationStatus(result === "granted" ? "granted" : "denied");
    } finally {
      setIsRequesting(false);
    }
  };

  const finish = () => {
    setOnboardingCompleted(true);
    router.replace(NEXT_ROUTE);
  };

  const notifText: Record<NotificationStatus, string> = {
    idle: t("preferences.notifIdle"),
    granted: t("preferences.notifGranted"),
    denied: t("preferences.notifDenied"),
    unavailable: t("preferences.notifUnavailable"),
  };

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6">
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold text-foreground">{t("preferences.title")}</h1>
          <p className="text-base text-muted">{t("preferences.subtitle")}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={finish}>
          {t("preferences.skip")}
        </Button>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-foreground">{t("preferences.language")}</h2>
        <LanguagePicker value={locale} onChange={setLocale} aria-label={t("preferences.language")} />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-foreground">{t("preferences.notifications")}</h2>
        <Card className="flex items-start gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-warning-soft text-warning">
            {notificationStatus === "granted" ? <BellRing size={20} aria-hidden /> : <Bell size={20} aria-hidden />}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h3 className="text-base font-medium text-foreground">{t("preferences.notifTitle")}</h3>
              <p className="text-sm text-muted">{notifText[notificationStatus]}</p>
            </div>
            {(notificationStatus === "idle" || notificationStatus === "granted") && (
              <Button variant="secondary" size="sm" className="w-fit" onClick={requestNotifications} isLoading={isRequesting} disabled={notificationStatus === "granted"}>
                {notificationStatus === "granted" ? t("preferences.enabled") : t("preferences.enableNotifications")}
              </Button>
            )}
          </div>
        </Card>
      </section>

      <Button size="lg" fullWidth onClick={finish} className="mt-auto">
        {t("preferences.continue")}
      </Button>
    </main>
  );
}
