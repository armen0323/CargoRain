"use client";

import { Globe } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Dialog, SettingsRow } from "@/components/ui";
import { LanguagePicker } from "@/features/preferences/components/language-picker";
import { LANGUAGES, type LanguageCode } from "@/features/preferences/languages";
import { useSettingsStore } from "@/store/settings.store";

// Settings row showing the current language; opens the picker in a dialog
// (mobile: a bottom sheet on the Account tab).
export function LanguageRow() {
  const { t } = useTranslation();
  const locale = useSettingsStore((s) => s.locale);
  const setLocale = useSettingsStore((s) => s.setLocale);
  const [isOpen, setIsOpen] = useState(false);
  const current = LANGUAGES.find((l) => l.code === locale) ?? LANGUAGES[0];

  const select = (code: LanguageCode) => {
    if (code !== locale) setLocale(code);
    setIsOpen(false);
  };

  return (
    <>
      <SettingsRow
        icon={Globe}
        tone="teal"
        label={t("account.language")}
        description={t("account.rows.language")}
        value={`${current.flag} ${current.native}`}
        onClick={() => setIsOpen(true)}
      />
      <Dialog isOpen={isOpen} onOpenChange={setIsOpen} variant="sheet" title={t("account.chooseLanguage")} description={t("account.chooseLanguageDesc")}>
        <LanguagePicker value={locale} onChange={select} aria-label={t("account.chooseLanguage")} />
      </Dialog>
    </>
  );
}
