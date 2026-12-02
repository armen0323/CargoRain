import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Map" };

export default function MapPage() {
  return (
    <ScreenPlaceholder
      title="Map"
      source="src/app/(activity)/map.tsx"
      description="Load density clusters (MapLibre on mobile → maplibre-gl on web)."
    />
  );
}
