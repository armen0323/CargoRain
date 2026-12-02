import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Onboarding" };

export default function OnboardingPage() {
  return (
    <ScreenPlaceholder
      title="Onboarding"
      source="src/app/(public)/onboarding.tsx"
      description="Product intro slides."
    />
  );
}
