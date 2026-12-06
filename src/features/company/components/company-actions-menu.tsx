"use client";

import { Ban, CircleCheck, Copy, Heart, HeartOff, MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, ConfirmDialog, Menu, Tooltip, useToast, type MenuItem } from "@/components/ui";
import useBlockCompany from "@/features/blocked-companies/hooks/useBlockCompany";
import useToggleCompanyFavorite from "@/features/company/hooks/useToggleCompanyFavorite";
import { useAuthStore } from "@/store/auth.store";

// Two carriers (or two customers) can't favorite each other; combo works with both
const canFavoriteType = (mine?: CompanyType, theirs?: CompanyType) => !mine || !theirs || mine === "combo" || mine !== theirs;

// The profile's "more" menu: favorite, copy docket number, block / unblock
// (mobile: features/company/components/company-actions.tsx)
export function CompanyActionsMenu({ profile, companyName }: { profile?: CompanyProfile; companyName: string }) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const me = useAuthStore((s) => s.user);
  const [isBlockDialogOpen, setIsBlockDialogOpen] = useState(false);
  const companyId = profile?.id ?? "";
  // Our own company can be opened too, but not favorited or blocked
  const isOwn = !!profile && profile.id === me?.id;
  const isBlocked = !!profile?.isBlock;
  const isFavorite = !!profile?.isFavorite;
  // A blocked company can't be favorited (400 COMPANY_IS_BLOCKED)
  const canFavorite = !!profile && !isOwn && !isBlocked && canFavoriteType(me?.companyType, profile.companyType);
  const { mutate: setBlocked, isPending: isBlocking } = useBlockCompany();
  const { mutate: setFavorite } = useToggleCompanyFavorite(companyId);

  const copyDocket = async () => {
    if (profile?.docket == null) return;
    await navigator.clipboard.writeText(String(profile.docket));
    toast.show({ variant: "success", label: t("company.docketCopied") });
  };

  const items: MenuItem[] = [
    ...(canFavorite
      ? [
          {
            key: "favorite",
            label: t(isFavorite ? "company.removeFromFavorites" : "company.addToFavorites"),
            icon: isFavorite ? <HeartOff size={16} /> : <Heart size={16} />,
            onSelect: () => setFavorite(!isFavorite),
          },
        ]
      : []),
    ...(profile?.docket != null ? [{ key: "docket", label: t("company.copyDocket"), icon: <Copy size={16} />, onSelect: copyDocket }] : []),
    ...(profile && !isOwn
      ? [
          isBlocked
            ? { key: "unblock", label: t("company.unblock"), icon: <CircleCheck size={16} />, onSelect: () => setBlocked({ id: companyId, block: false }), separator: true }
            : { key: "block", label: t("company.block"), icon: <Ban size={16} />, isDestructive: true, onSelect: () => setIsBlockDialogOpen(true), separator: true },
        ]
      : []),
  ];
  // Nothing to offer (platform load, own company with no docket, loading)
  if (!items.length) return null;

  return (
    <>
      <Menu
        align="end"
        label={t("company.moreActions")}
        trigger={(p) => (
          <Tooltip content={t("company.moreActions")} side="bottom">
            <Button {...p} variant="tertiary" isIconOnly aria-label={t("company.moreActions")}>
              <MoreHorizontal size={18} aria-hidden />
            </Button>
          </Tooltip>
        )}
        items={items}
      />
      <ConfirmDialog
        isOpen={isBlockDialogOpen}
        onOpenChange={setIsBlockDialogOpen}
        title={t("company.blockTitle", { name: companyName })}
        description={t("company.blockDescription")}
        confirmLabel={t("company.block")}
        isDestructive
        isPending={isBlocking}
        onConfirm={() => setBlocked({ id: companyId, block: true }, { onSettled: () => setIsBlockDialogOpen(false) })}
      />
    </>
  );
}
