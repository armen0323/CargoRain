"use client";

import { HandCoins, Package, Truck, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ButtonLink } from "@/components/ui";
import { useMatchingLoadsCount, useMatchingTrucksCount } from "@/features/matching/hooks/useMatching";

export interface PostLink {
  href: string;
  icon: LucideIcon;
  label: string;
}

// What an own post leads to: offers made on it, posts that fit it
export function PostLinks({ links }: { links: PostLink[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {links.map(({ href, icon: Icon, label }) => (
        <ButtonLink key={href} href={href} variant="accent-soft" size="xs">
          <Icon size={14} aria-hidden /> {label}
        </ButtonLink>
      ))}
    </div>
  );
}

// "3 offers" · "12 trucks fit this load". Only a load still on the board has either
export function useLoadLinks(cargo: MyCargo): PostLink[] {
  const { t } = useTranslation();
  const isActive = cargo.status === "active";
  const { data: trucks } = useMatchingTrucksCount(cargo.id, isActive);
  const id = encodeURIComponent(cargo.id);
  const links: PostLink[] = [];
  if (isActive && cargo.offersCount) links.push({ href: `/offers/${id}`, icon: HandCoins, label: t("offers.count", { count: cargo.offersCount }) });
  if (isActive && trucks) links.push({ href: `/freight/matching/${id}`, icon: Truck, label: t("matching.trucksFit", { count: trucks }) });
  return links;
}

// "5 loads fit this truck"
export function useTruckLinks(truck: Truck): PostLink[] {
  const { t } = useTranslation();
  const isActive = truck.status === "active";
  const { data: loads } = useMatchingLoadsCount(truck.id, isActive);
  return isActive && loads ? [{ href: `/truck/matching/${encodeURIComponent(truck.id)}`, icon: Package, label: t("matching.loadsFit", { count: loads }) }] : [];
}
