import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <ScreenPlaceholder
      title="Sign up"
      source="src/app/(auth)/signup.tsx"
      description="Company registration (carrier / customer / combo)."
    />
  );
}
