import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Pick location" };

export default function FreightPickLocationPage() {
  return (
    <ScreenPlaceholder
      title="Pick location"
      source="src/app/(freight)/freight/pick-location.tsx"
      description="Map point picker (store/map-pick.store.ts)."
    />
  );
}
