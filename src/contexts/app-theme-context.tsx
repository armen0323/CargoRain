"use client";

import React, { createContext, useCallback, useContext, useLayoutEffect, useMemo, useSyncExternalStore } from "react";

// Same theme names as the mobile app (uniwind themes). `light`/`dark` are the
// default skin; the rest are the ported themes in styles/themes.
export const THEMES = ["light", "dark", "lavender-light", "lavender-dark", "mint-light", "mint-dark", "sky-light", "sky-dark"] as const;
export type ThemeName = (typeof THEMES)[number];

// The four skins; each comes in light and dark. `prefix` + "light" | "dark" is
// the ThemeName. The swatch is the skin's accent, read from its theme file.
export const THEME_SKINS = [
  { prefix: "", label: "Default", swatch: "oklch(0.6204 0.195 253.83)" },
  { prefix: "lavender-", label: "Lavender", swatch: "oklch(77% 0.13 305)" },
  { prefix: "mint-", label: "Mint", swatch: "oklch(82% 0.12 155)" },
  { prefix: "sky-", label: "Sky", swatch: "oklch(78% 0.16 225)" },
] as const;
export type ThemeSkin = (typeof THEME_SKINS)[number]["prefix"];
export const getThemeSkin = (theme: ThemeName) => theme.replace(/(light|dark)$/, "") as ThemeSkin;

export const THEME_STORAGE_KEY = "theme";
export const DEFAULT_THEME: ThemeName = "light";

// Runs in <head> before first paint so a saved theme never flashes
// (see Next docs: "Preventing flash before hydration" → Themes).
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(!t){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

interface AppThemeContextType {
  currentTheme: ThemeName;
  isLight: boolean;
  isDark: boolean;
  setTheme: (theme: ThemeName) => void;
  toggleTheme: () => void;
}

const AppThemeContext = createContext<AppThemeContextType | undefined>(undefined);

const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
const getSnapshot = (): ThemeName => (document.documentElement.getAttribute("data-theme") as ThemeName) ?? DEFAULT_THEME;
// The same choice as themeInitScript
const getSavedTheme = (): ThemeName => {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY) as ThemeName | null;
    return saved ?? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  } catch {
    return getSnapshot();
  }
};
const getServerSnapshot = (): ThemeName => DEFAULT_THEME;

export const AppThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Another language is another <html> (app/[lang]/layout.tsx), drawn with the default theme and
  // without the head script: put the saved one back before it is painted
  useLayoutEffect(() => {
    const saved = getSavedTheme();
    if (getSnapshot() === saved) return;
    document.documentElement.setAttribute("data-theme", saved);
    listeners.forEach((l) => l());
  }, []);

  const setTheme = useCallback((next: ThemeName) => {
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {}
    listeners.forEach((l) => l());
  }, []);

  const isDark = theme === "dark" || theme.endsWith("-dark");

  // light <-> dark within the same skin, like the mobile toggle
  const toggleTheme = useCallback(() => {
    const next = isDark ? theme.replace(/dark$/, "light") : theme.replace(/light$/, "dark");
    setTheme(next as ThemeName);
  }, [isDark, theme, setTheme]);

  const value = useMemo(() => ({ currentTheme: theme, isLight: !isDark, isDark, setTheme, toggleTheme }), [theme, isDark, setTheme, toggleTheme]);

  return <AppThemeContext.Provider value={value}>{children}</AppThemeContext.Provider>;
};

export const useAppTheme = () => {
  const context = useContext(AppThemeContext);
  if (!context) {
    throw new Error("useAppTheme must be used within AppThemeProvider");
  }
  return context;
};
