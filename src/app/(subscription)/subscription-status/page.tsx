import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Subscription status" };

export default function SubscriptionStatusPage() {
  return (
    <ScreenPlaceholder
      title="Subscription status"
      source="src/app/(subscription)/subscription-status.tsx"
    />
  );
}
