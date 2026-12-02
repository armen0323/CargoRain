import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Verify code" };

export default function VerifyOtpPage() {
  return (
    <ScreenPlaceholder
      title="Verify code"
      source="src/app/(auth)/verify-otp.tsx"
      description="6-digit OTP for signup / password reset."
    />
  );
}
