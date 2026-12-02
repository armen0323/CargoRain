import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() {
  return (
    <ScreenPlaceholder
      title="Account"
      source="src/app/(tabs)/account.tsx"
      description="Profile, team, notifications, language, theme, subscription."
    />
  );
}
