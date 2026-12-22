"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card, RadioGroup, Tabs, ThemePreview } from "@/components/ui";
import { getThemeSkin, THEME_SKINS, useAppTheme, type ThemeName, type ThemeSkin } from "@/contexts/app-theme-context";

// How the site looks (mobile: features/account/components/theme): light or dark, and the skin,
// each shown as the site in miniature. Switching one keeps the other
export function ThemePicker() {
  const { t } = useTranslation();
  const { currentTheme, isDark, setTheme, toggleTheme } = useAppTheme();

  return (
    <section className="flex flex-col gap-3" aria-labelledby="theme-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="theme-title" className="text-lg font-semibold text-foreground">
          {t("account.appearance.title")}
        </h2>
        <Tabs<"light" | "dark">
          variant="soft"
          size="sm"
          aria-label={t("account.appearance.mode")}
          value={isDark ? "dark" : "light"}
          onValueChange={(mode) => (mode === "dark") !== isDark && toggleTheme()}
          items={[
            {
              value: "light",
              label: (
                <>
                  <Sun size={16} aria-hidden /> {t("account.appearance.light")}
                </>
              ),
            },
            {
              value: "dark",
              label: (
                <>
                  <Moon size={16} aria-hidden /> {t("account.appearance.dark")}
                </>
              ),
            },
          ]}
        />
      </div>
      <Card padding="lg" className="border border-border/60 max-sm:p-3">
        <RadioGroup<ThemeSkin | "default">
          aria-label={t("account.theme")}
          layout="preview"
          className="grid-cols-2 gap-2.5 sm:grid-cols-2 sm:gap-3.5 md:grid-cols-4"
          value={getThemeSkin(currentTheme) || "default"}
          onChange={(skin) => setTheme(`${skin === "default" ? "" : skin}${isDark ? "dark" : "light"}` as ThemeName)}
          options={THEME_SKINS.map((s) => ({ value: s.prefix || "default", label: s.label, icon: <ThemePreview swatch={s.swatch} /> }))}
        />
      </Card>
    </section>
  );
}
