import { Crown, Feather, Zap, type LucideIcon } from "lucide-react";

export type PlanId = "free" | "pro" | "max";

export type Plan = {
  id: PlanId;
  icon: LucideIcon;
  // Monthly price in USD for a carrier or customer company
  monthlyPrice: number;
  popular?: boolean;
  // `account.plans.features.<key>` i18n keys
  features: string[];
};

// Mock plans until the backend has GET /subscriptions/plans (CLAUDE.md §6.2)
export const PLANS: Plan[] = [
  {
    id: "free",
    icon: Feather,
    monthlyPrice: 0,
    features: ["browseBoard", "postLimit", "companyProfile", "basicFilters"],
  },
  {
    id: "pro",
    icon: Zap,
    monthlyPrice: 25,
    popular: true,
    features: ["everythingFree", "unlimitedPosts", "contacts", "allFilters", "favorites"],
  },
  {
    id: "max",
    icon: Crown,
    monthlyPrice: 50,
    features: ["everythingPro", "topPlacement", "verifiedBadge", "team", "prioritySupport"],
  },
];

// Combo companies get both boards (loads and trucks), so they pay twice
export const COMBO_PRICE_MULTIPLIER = 2;

export const planPrice = (plan: Plan, isCombo: boolean) => plan.monthlyPrice * (isCombo ? COMBO_PRICE_MULTIPLIER : 1);
