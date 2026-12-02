import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Favorite companies" };

export default function FavoriteCompaniesPage() {
  return (
    <ScreenPlaceholder
      title="Favorite companies"
      source="src/app/(activity)/favorite-companies.tsx"
    />
  );
}
