"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useAppTheme, type ThemeName } from "@/contexts/app-theme-context";

// Skins from load-board (default, lavender, mint, sky) × light / dark
// Swatch = the skin's accent (from its theme file)
const SKINS = [
  { value: "", label: "Default", swatch: "oklch(0.6204 0.195 253.83)" },
  { value: "lavender-", label: "Lavender", swatch: "oklch(77% 0.13 305)" },
  { value: "mint-", label: "Mint", swatch: "oklch(82% 0.12 155)" },
  { value: "sky-", label: "Sky", swatch: "oklch(78% 0.16 225)" },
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
          size="sm"
          value={skin}
          onChange={(next) => setTheme(`${next}${mode}` as ThemeName)}
          options={SKINS.map((s) => ({
            value: s.value,
            label: s.label,
            icon: <span className="block size-3.5 rounded-full ring-1 ring-border" style={{ background: s.swatch }} />,
          }))}
          className="w-36"
        />
      )}
      <Button variant="tertiary" size="sm" isIconOnly aria-label="Toggle dark mode" onClick={toggleTheme}>
        {isDark ? <Sun size={18} /> : <Moon size={18} />}
      </Button>
    </div>
  );
}
