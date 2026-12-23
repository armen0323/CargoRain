"use client";

import { Package, Plus, Truck } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, Menu } from "@/components/ui";
import { PostingLockedDialog } from "@/features/account/components/verification-notice";
import { getAccountLock } from "@/helpers/utils/account-status";
import { useAuthStore } from "@/store/auth.store";
import { POST_HREFS, PostLink } from "./post-link";
import { useRouter } from "@/i18next/navigation";

// The page's primary action (mobile: board/add-fab.tsx): carriers post a
// truck, customers a load, combo companies choose from a menu
export function AddPostButton({ size = "md" }: { size?: "sm" | "md" }) {
  const { t } = useTranslation();
  const router = useRouter();
  const companyType = useAuthStore((s) => s.user?.companyType);
  const isLocked = useAuthStore((s) => !!getAccountLock(s.user));
  const [isLockedOpen, setIsLockedOpen] = useState(false);
  const open = (kind: "load" | "truck") => (isLocked ? setIsLockedOpen(true) : router.push(POST_HREFS[kind]));

  if (companyType === "combo") {
    return (
      <>
        <Menu
          align="end"
          trigger={(p) => (
            <Button {...p} size={size}>
              <Plus size={18} aria-hidden /> {t("common.add")}
            </Button>
          )}
          items={[
            { key: "load", label: t("load.addLoad"), icon: <Package size={16} />, onSelect: () => open("load") },
            { key: "truck", label: t("load.addTruck"), icon: <Truck size={16} />, onSelect: () => open("truck") },
          ]}
        />
        <PostingLockedDialog isOpen={isLockedOpen} onOpenChange={setIsLockedOpen} />
      </>
    );
  }
  const isCarrier = companyType === "carrier";
  return (
    <PostLink size={size} kind={isCarrier ? "truck" : "load"}>
      <Plus size={18} aria-hidden /> {isCarrier ? t("load.addTruck") : t("load.addLoad")}
    </PostLink>
  );
}
