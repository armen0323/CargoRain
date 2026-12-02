import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <ScreenPlaceholder
      title="Forgot password"
      source="src/app/(auth)/forgot-password.tsx"
    />
  );
}
