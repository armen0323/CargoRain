"use client";

import { themeInitScript } from "@/contexts/app-theme-context";

// Sets the saved theme before the first paint. A client component, so `typeof window` is also right when another
// language renders <head> again in the browser: React warns about a runnable <script> there, and it needs to run only once
export function ThemeScript() {
  return <script type={typeof window === "undefined" ? "text/javascript" : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: themeInitScript }} />;
}
