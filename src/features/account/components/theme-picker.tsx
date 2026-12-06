"use client";

import { useTranslation } from "react-i18next";
import { RadioGroup } from "@/components/ui";
import { getThemeSkin, THEME_SKINS, useAppTheme, type ThemeName, type ThemeSkin } from "@/contexts/app-theme-context";

// The skin picker on Account (mobile: features/account/components/theme).
// Switching skin keeps the current light/dark mode.
export function ThemePicker() {
  const { t } = useTranslation();
  const { currentTheme, isDark, setTheme } = useAppTheme();

  return (
    <RadioGroup<ThemeSkin | "default">
      aria-label={t("account.theme")}
      layout="tile"
      className="grid-cols-2 sm:grid-cols-4"
      value={getThemeSkin(currentTheme) || "default"}
      onChange={(skin) => setTheme(`${skin === "default" ? "" : skin}${isDark ? "dark" : "light"}` as ThemeName)}
      options={THEME_SKINS.map((s) => ({
        value: s.prefix || "default",
        label: s.label,
        icon: <span aria-hidden className="block size-8 rounded-full ring-4 ring-default" style={{ background: s.swatch }} />,
      }))}
    />
  );
}
