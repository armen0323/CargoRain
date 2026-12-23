"use client";

import { useEffect } from "react";

// The title of the header mounted last: the one that counts when a page shows several (/ui-kit)
let wanted = "";

const apply = () => {
  if (wanted && document.title !== wanted) document.title = wanted;
};

// The tab title follows the page's translated heading ("Board · CargoRain").
// Pages are client components, so their titles can't come from metadata.
export function useDocumentTitle(title: unknown) {
  useEffect(() => {
    if (typeof title !== "string" || !title) return;
    const own = `${title} · CargoRain`;
    wanted = own;
    apply();
    // Next puts the metadata's title back when only the query changes (a filter in the URL)
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => {
      observer.disconnect();
      if (wanted === own) wanted = "";
    };
  }, [title]);
}
