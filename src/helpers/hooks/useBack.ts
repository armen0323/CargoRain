import { useTranslation } from "react-i18next";
import { usePathname } from "@/i18next/navigation";
import { getPath, getTrailLabel, stepTo, useTrailStore } from "@/store/trail.store";

interface BackTarget {
  href: string;
  label: string;
}

// PageHeader's `back` for a page that opens from many places: the page before it in this tab.
// `fallback`: where a page opened by a direct link leads
export function useBack(fallback: BackTarget): BackTarget {
  const { t } = useTranslation();
  const path = usePathname();
  // The page renders before TrailRecorder adds it, hence stepTo
  const previous = useTrailStore((s) => stepTo(s.trail, path).at(-2));
  if (!previous) return fallback;
  const previousPath = getPath(previous);
  // The fallback's own label can be better: the company's name
  if (previousPath === getPath(fallback.href)) return { href: previous, label: fallback.label };
  const label = getTrailLabel(previousPath);
  return label ? { href: previous, label: t(label) } : fallback;
}
