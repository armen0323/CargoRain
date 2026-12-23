"use client";

import { I18nextProvider } from "react-i18next";
import type { LanguageCode } from "@/features/preferences/languages";
import { getI18n } from "@/i18next/i18next";
import { LocaleContext } from "@/i18next/locale-context";

// `locale` comes from the URL (app/[lang]/layout.tsx), so the server already renders the right language
export function I18nProvider({ locale, children }: { locale: LanguageCode; children: React.ReactNode }) {
  return (
    <LocaleContext value={locale}>
      <I18nextProvider i18n={getI18n(locale)}>{children}</I18nextProvider>
    </LocaleContext>
  );
}
