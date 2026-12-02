import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Account info" };

export default function AccountInfoPage() {
  return (
    <ScreenPlaceholder
      title="Account info"
      source="src/app/(profile)/account-info.tsx"
    />
  );
}
