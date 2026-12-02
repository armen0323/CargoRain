import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Search companies" };

export default function SearchCompanyPage() {
  return (
    <ScreenPlaceholder
      title="Search companies"
      source="src/app/(activity)/search-company.tsx"
    />
  );
}
