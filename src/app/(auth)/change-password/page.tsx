import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Change password" };

export default function ChangePasswordPage() {
  return (
    <ScreenPlaceholder
      title="Change password"
      source="src/app/(auth)/change-password.tsx"
    />
  );
}
