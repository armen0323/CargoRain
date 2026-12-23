"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { usePathname } from "@/i18next/navigation";
import { useTrailStore } from "@/store/trail.store";

// Notes every page opened, for useBack
export function TrailRecorder() {
  const path = usePathname();
  const query = useSearchParams().toString();
  const visit = useTrailStore((s) => s.visit);
  useEffect(() => visit(query ? `${path}?${query}` : path), [visit, path, query]);
  return null;
}
