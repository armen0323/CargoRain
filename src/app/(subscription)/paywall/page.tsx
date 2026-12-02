import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Subscription plans" };

export default function PaywallPage() {
  return (
    <ScreenPlaceholder
      title="Subscription plans"
      source="src/app/(subscription)/paywall.tsx"
    />
  );
}
