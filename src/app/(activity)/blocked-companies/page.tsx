import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Blocked companies" };

export default function BlockedCompaniesPage() {
  return (
    <ScreenPlaceholder
      title="Blocked companies"
      source="src/app/(activity)/blocked-companies.tsx"
    />
  );
}
