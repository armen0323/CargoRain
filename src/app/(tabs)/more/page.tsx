import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "More" };

export default function MorePage() {
  return (
    <ScreenPlaceholder
      title="More"
      source="src/app/(tabs)/more.tsx"
      description="Grouped links: favorites, companies, map, legal."
    />
  );
}
