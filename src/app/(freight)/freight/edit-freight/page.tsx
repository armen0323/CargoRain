import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Edit load" };

export default function FreightEditFreightPage() {
  return (
    <ScreenPlaceholder
      title="Edit load"
      source="src/app/(freight)/freight/edit-freight.tsx"
    />
  );
}
