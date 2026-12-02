import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Post a truck" };

export default function TruckAddTruckPage() {
  return (
    <ScreenPlaceholder
      title="Post a truck"
      source="src/app/(freight)/truck/add-truck.tsx"
      description="Carrier's free truck (API contract in TRUCK_API.md)."
    />
  );
}
