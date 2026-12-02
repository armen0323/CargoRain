import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Company loads" };

export default function CompanyLoadsPage() {
  return (
    <ScreenPlaceholder
      title="Company loads"
      source="src/app/(company)/company/loads.tsx"
      description="All active loads of a company."
    />
  );
}
