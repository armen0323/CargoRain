"use client";

import { useSearchParams } from "next/navigation";
import { LoadTile } from "@/components/cargo";
import { CompanyPostList } from "@/features/company/components/company-post-list";
import { useCompanyActiveLoads } from "@/features/company/hooks/useCompanyProfile";

// All of a company's active load posts
export default function CompanyLoadsPage() {
  const id = useSearchParams().get("id") ?? "";
  const query = useCompanyActiveLoads(id);
  return (
    <CompanyPostList
      kind="load"
      companyId={id}
      query={query}
      getDate={(cargo) => cargo.pickUpDate}
      renderTile={(cargo, isStacked) => <LoadTile cargo={cargo} isStacked={isStacked} />}
    />
  );
}
