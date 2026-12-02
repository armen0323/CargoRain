import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <ScreenPlaceholder
      title="Log in"
      source="src/app/(auth)/login.tsx"
    />
  );
}
