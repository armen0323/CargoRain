import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Preferences" };

export default function PreferencesPage() {
  return (
    <ScreenPlaceholder
      title="Preferences"
      source="src/app/(public)/preferences.tsx"
      description="First-run language / theme / notification setup."
    />
  );
}
