import { ArrowLeftRight, Building2, Package, Truck, type LucideIcon } from "lucide-react";
import type { IconTone } from "@/components/ui";

// Each company type's mark: the tile that filters by it and its cards' band
export const COMPANY_TYPES: CompanyType[] = ["customer", "carrier", "combo"];
export const COMPANY_TYPE_MARKS: Record<CompanyType, { icon: LucideIcon; tone: IconTone }> = {
  customer: { icon: Package, tone: "blue" },
  carrier: { icon: Truck, tone: "teal" },
  combo: { icon: ArrowLeftRight, tone: "violet" },
};
export const ALL_COMPANIES_MARK: { icon: LucideIcon; tone: IconTone } = { icon: Building2, tone: "orange" };
export const isCompanyType = (value: string | null): value is CompanyType => COMPANY_TYPES.includes(value as CompanyType);

// saved: the server's order, newest mark first
export type FavoriteCompanySort = "saved" | "name";
export const FAVORITE_COMPANY_SORTS: FavoriteCompanySort[] = ["saved", "name"];

// Name, place or docket contains the text; "482 913" finds 482913
export const matchesCompanySearch = (company: FavoriteCompany, search: string) => {
  const text = search.trim().toLowerCase();
  if (!text) return true;
  const digits = text.replace(/\s/g, "");
  return (
    [company.companyName, company.city, company.country].some((value) => value?.toLowerCase().includes(text)) ||
    (/^\d+$/.test(digits) && String(company.docket ?? "").includes(digits))
  );
};

// 482913 → "482 913"
export const formatDocket = (docket: number) => String(docket).replace(/\B(?=(\d{3})+$)/g, "\u00a0");
