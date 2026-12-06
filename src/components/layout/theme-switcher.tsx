"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { getThemeSkin, THEME_SKINS, useAppTheme, type ThemeName } from "@/contexts/app-theme-context";

export function ThemeSwitcher({ compact }: { compact?: boolean }) {
  const { t } = useTranslation();
  const { currentTheme, isDark, setTheme, toggleTheme } = useAppTheme();
  const skin = getThemeSkin(currentTheme);
  const mode = isDark ? "dark" : "light";

  return (
    <div className="flex items-center gap-2">
      {!compact && (
        <Select
          aria-label={t("account.theme")}
          size="sm"
          value={skin}
          onChange={(next) => setTheme(`${next}${mode}` as ThemeName)}
          options={THEME_SKINS.map((s) => ({
            value: s.prefix,
            label: s.label,
            icon: <span className="block size-3.5 rounded-full ring-1 ring-border" style={{ background: s.swatch }} />,
          }))}
          className="w-36"
        />
      )}
      <Button variant="tertiary" size="sm" isIconOnly aria-label={t("account.darkMode")} onClick={toggleTheme}>
        {isDark ? <Sun size={18} /> : <Moon size={18} />}
      </Button>
    </div>
  );
}
