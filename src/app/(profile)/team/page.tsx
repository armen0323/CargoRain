import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Team" };

export default function TeamPage() {
  return (
    <ScreenPlaceholder
      title="Team"
      source="src/app/(profile)/team/index.tsx"
      description="Company members (admins / dispatchers)."
    />
  );
}
