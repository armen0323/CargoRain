import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Board filters" };

export default function FiltersPage() {
  return (
    <ScreenPlaceholder
      title="Board filters"
      source="src/app/(modal)/filters.tsx"
      description="Modal sheet on mobile; candidate for an intercepting route on web."
    />
  );
}
