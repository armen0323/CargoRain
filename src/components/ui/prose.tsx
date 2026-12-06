"use client";

import { useMemo } from "react";
import { cn } from "@/helpers/utils/cn";
import { sanitizeHtml } from "@/helpers/utils/sanitize-html";

// Rich text from the API (legal documents) in the app's type scale and
// theme colors. The HTML is sanitized again in the browser before rendering.
export function Prose({ html, className }: { html: string; className?: string }) {
  const clean = useMemo(() => (typeof window === "undefined" ? "" : sanitizeHtml(html)), [html]);
  return (
    <div
      className={cn(
        "max-w-(--reading-max-width) text-base leading-relaxed text-foreground wrap-break-word",
        "[&_h1]:mt-2 [&_h1]:mb-4 [&_h1]:text-2xl [&_h1]:font-semibold [&_h2]:mt-6 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mt-5 [&_h3]:mb-1.5 [&_h3]:text-base [&_h3]:font-semibold",
        "[&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-3 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:mb-1",
        "[&_a]:text-link [&_a]:underline [&_blockquote]:mb-3 [&_blockquote]:border-l-4 [&_blockquote]:border-border [&_blockquote]:pl-3 [&_blockquote]:text-muted [&_hr]:my-5 [&_hr]:border-border",
        className,
      )}
      dangerouslySetInnerHTML={{ __html: clean }}
    />
  );
}
