import type { LanguageCode } from "../features/preferences/languages";

// The language lives in the URL's first segment (/hy/board, /ru/board), as on the landing site.
// Everything that needs it reads it from there; nothing is kept in localStorage.
export const LOCALES = ["hy", "ru", "en"] as const satisfies readonly LanguageCode[];
export const DEFAULT_LOCALE: LanguageCode = "hy";

// The language last picked in the menu. Only proxy.ts reads it, for links that name no language (a push, a shared load)
export const LOCALE_COOKIE = "NEXT_LOCALE";

export const isLocale = (value: string | undefined): value is LanguageCode => (LOCALES as readonly string[]).includes(value ?? "");

const LOCALE_PREFIX = new RegExp(`^/(${LOCALES.join("|")})(?=[/?#]|$)`);

export const getPathLocale = (path: string) => path.match(LOCALE_PREFIX)?.[1] as LanguageCode | undefined;

// "/hy/board?view=carrier" → "/board?view=carrier"
export const stripLocale = (path: string) => {
  const rest = path.replace(LOCALE_PREFIX, "");
  return rest.startsWith("/") ? rest : `/${rest}`;
};

// "/board" → "/hy/board". Other sites, tel:, mailto:, "#…" and "?…" stay as they are, and so does a path that names its language
export const withLocale = (path: string, locale: LanguageCode) => {
  if (!path.startsWith("/") || path.startsWith("//") || getPathLocale(path)) return path;
  return `/${locale}${path.replace(/^\/(?=[?#]|$)/, "")}`;
};
