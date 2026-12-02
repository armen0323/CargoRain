import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Activate account" };

export default function ActivateAccountPage() {
  return (
    <ScreenPlaceholder
      title="Activate account"
      source="src/app/(auth)/activate-account.tsx"
      description="Invited member sets their own password (accept-invitation)."
    />
  );
}
