"use client";

import { Package, Plus, Truck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { Button, ButtonLink, Menu } from "@/components/ui";
import { useAuthStore } from "@/store/auth.store";

// The page's primary action (mobile: board/add-fab.tsx): carriers post a
// truck, customers a load, combo companies choose from a menu
export function AddPostButton() {
  const { t } = useTranslation();
  const router = useRouter();
  const companyType = useAuthStore((s) => s.user?.companyType);

  if (companyType === "combo") {
    return (
      <Menu
        align="end"
        trigger={(p) => (
          <Button {...p}>
            <Plus size={18} aria-hidden /> {t("common.add")}
          </Button>
        )}
        items={[
          { key: "load", label: t("load.addLoad"), icon: <Package size={16} />, onSelect: () => router.push("/freight/add-freight") },
          { key: "truck", label: t("load.addTruck"), icon: <Truck size={16} />, onSelect: () => router.push("/truck/add-truck") },
        ]}
      />
    );
  }
  const isCarrier = companyType === "carrier";
  return (
    <ButtonLink href={isCarrier ? "/truck/add-truck" : "/freight/add-freight"}>
      <Plus size={18} aria-hidden /> {isCarrier ? t("load.addTruck") : t("load.addLoad")}
    </ButtonLink>
  );
}
