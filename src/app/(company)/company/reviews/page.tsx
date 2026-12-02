import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Company reviews" };

export default function CompanyReviewsPage() {
  return (
    <ScreenPlaceholder
      title="Company reviews"
      source="src/app/(company)/company/reviews.tsx"
    />
  );
}
