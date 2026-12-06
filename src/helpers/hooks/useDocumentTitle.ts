"use client";

import { useEffect } from "react";

// The tab title follows the page's translated heading ("Board · CargoRain").
// Metadata can't do this: the language is only known in the browser.
export function useDocumentTitle(title: unknown) {
  useEffect(() => {
    if (typeof title === "string" && title) document.title = `${title} · CargoRain`;
  }, [title]);
}
