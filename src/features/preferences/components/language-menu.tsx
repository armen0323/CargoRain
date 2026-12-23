"use client";

import { Check, Languages } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button, Menu } from "@/components/ui";
import { useSetLocale } from "@/i18next/navigation";
import { LANGUAGES } from "../languages";
import { useLocale } from "@/i18next/locale-context";

// Compact language switch for screens without the Account page (auth, welcome)
export function LanguageMenu() {
  const { t } = useTranslation();
  const locale = useLocale();
  const setLocale = useSetLocale();
  const current = LANGUAGES.find((l) => l.code === locale) ?? LANGUAGES[1];

  return (
    <Menu
      align="end"
      label={t("account.language")}
      trigger={(p) => (
        <Button {...p} variant="tertiary" size="sm" aria-label={t("account.language")}>
          <Languages size={16} aria-hidden />
          {current.code.toUpperCase()}
        </Button>
      )}
      items={LANGUAGES.map((l) => ({
        key: l.code,
        label: l.native,
        icon: <span aria-hidden>{l.flag}</span>,
        end: l.code === locale ? <Check size={16} aria-hidden /> : undefined,
        onSelect: () => setLocale(l.code),
      }))}
    />
  );
}
