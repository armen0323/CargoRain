import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Create new password" };

export default function CreateNewPasswordPage() {
  return (
    <ScreenPlaceholder
      title="Create new password"
      source="src/app/(auth)/create-new-password.tsx"
    />
  );
}
