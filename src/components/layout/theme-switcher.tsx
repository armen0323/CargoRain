"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { useAppTheme, type ThemeName } from "@/contexts/app-theme-context";

// Skins from load-board (default, lavender, mint, sky) × light / dark
const SKINS = [
  { value: "", label: "Default" },
  { value: "lavender-", label: "Lavender" },
  { value: "mint-", label: "Mint" },
  { value: "sky-", label: "Sky" },
];

export function ThemeSwitcher({ compact }: { compact?: boolean }) {
  const { t } = useTranslation();
  const { currentTheme, isDark, setTheme, toggleTheme } = useAppTheme();
  const skin = currentTheme.replace(/(light|dark)$/, "");
  const mode = isDark ? "dark" : "light";

  return (
    <div className="flex items-center gap-2">
      {!compact && (
        <Select
          aria-label={t("account.theme")}
          value={skin}
          onChange={(e) => setTheme(`${e.target.value}${mode}` as ThemeName)}
          className="min-h-10 py-0 text-sm"
        >
          {SKINS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Select>
      )}
      <Button variant="tertiary" size="sm" isIconOnly aria-label="Toggle dark mode" onClick={toggleTheme}>
        {isDark ? <Sun size={18} /> : <Moon size={18} />}
      </Button>
    </div>
  );
}
