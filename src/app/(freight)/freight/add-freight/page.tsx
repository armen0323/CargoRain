import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Post a load" };

export default function FreightAddFreightPage() {
  return (
    <ScreenPlaceholder
      title="Post a load"
      source="src/app/(freight)/freight/add-freight.tsx"
    />
  );
}
