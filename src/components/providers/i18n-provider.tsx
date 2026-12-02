"use client";

import { useEffect } from "react";
import { I18nextProvider } from "react-i18next";
import i18n from "@/i18next/i18next";
import { useSettingsStore } from "@/store/settings.store";

// Applies the persisted locale after the settings store rehydrates on the client
export function I18nProvider({ children }: { children: React.ReactNode }) {
  const locale = useSettingsStore((s) => s.locale);
  const rehydrated = useSettingsStore((s) => s.rehydrated);

  useEffect(() => {
    if (!rehydrated) return;
    if (i18n.language !== locale) i18n.changeLanguage(locale);
    document.documentElement.lang = locale;
  }, [locale, rehydrated]);

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
