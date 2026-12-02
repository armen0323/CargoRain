import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Email verification" };

export default function EmailVerificationPage() {
  return (
    <ScreenPlaceholder
      title="Email verification"
      source="src/app/(auth)/email-verification.tsx"
    />
  );
}
