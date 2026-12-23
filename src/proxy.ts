import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, getPathLocale, isLocale, LOCALE_COOKIE } from "@/i18next/locale";

// The language picked before, else the browser's (same rules as the landing site)
const getPreferredLocale = (request: NextRequest) => {
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(saved)) return saved;

  const ranked = (request.headers.get("accept-language") ?? "")
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { lang: tag.toLowerCase().split("-")[0], q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const { lang } of ranked) {
    if (isLocale(lang)) return lang;
    // Kazakh, Kyrgyz, Belarusian and Ukrainian speakers usually prefer Russian over English here
    if (["kk", "ky", "be", "uk", "uz", "tg", "az"].includes(lang)) return "ru";
  }
  return DEFAULT_LOCALE;
};

// A link without a language (a push, a shared load, an old bookmark) gets one: /board → /hy/board
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (getPathLocale(pathname)) return;
  const url = request.nextUrl.clone();
  url.pathname = `/${getPreferredLocale(request)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Not Next's own files, nor any file with an extension (images, the push worker, map tiles)
  matcher: ["/((?!_next|.*\\..*).*)"],
};
