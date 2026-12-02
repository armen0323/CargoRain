import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "My Shipments" };

export default function MyShipmentsPage() {
  return (
    <ScreenPlaceholder
      title="My Shipments"
      source="src/app/(tabs)/my-shipments.tsx"
      description="Own loads by status (carriers: My Trucks)."
    />
  );
}
