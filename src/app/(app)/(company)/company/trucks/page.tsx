"use client";

import { useSearchParams } from "next/navigation";
import { TruckTile } from "@/components/cargo";
import { CompanyPostList } from "@/features/company/components/company-post-list";
import { useCompanyActiveTrucks } from "@/features/company/hooks/useCompanyProfile";

// All of a company's active truck posts
export default function CompanyTrucksPage() {
  const id = useSearchParams().get("id") ?? "";
  const query = useCompanyActiveTrucks(id);
  return (
    <CompanyPostList
      kind="truck"
      companyId={id}
      query={query}
      getDate={(truck) => truck.departureDate}
      renderTile={(truck, isStacked) => <TruckTile truck={truck} isStacked={isStacked} />}
    />
  );
}
