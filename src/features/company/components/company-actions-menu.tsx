"use client";

import { Ban, CircleCheck, Copy, Heart, MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, ConfirmDialog, Menu, Tooltip, useToast, type MenuItem } from "@/components/ui";
import useBlockCompany from "@/features/blocked-companies/hooks/useBlockCompany";
import useToggleCompanyFavorite from "@/features/company/hooks/useToggleCompanyFavorite";
import { useAuthStore } from "@/store/auth.store";

// Two carriers (or two customers) can't favorite each other; combo works with both
const canFavoriteType = (mine?: CompanyType, theirs?: CompanyType) => !mine || !theirs || mine === "combo" || mine !== theirs;

// The profile's heart. Not on our own company, a blocked one (400 COMPANY_IS_BLOCKED) or one of our own kind
export function CompanyFavoriteButton({ profile }: { profile: CompanyProfile }) {
  const { t } = useTranslation();
  const me = useAuthStore((s) => s.user);
  const { mutate, isPending } = useToggleCompanyFavorite(profile.id);
  if (profile.id === me?.id || profile.isBlock || !canFavoriteType(me?.companyType, profile.companyType)) return null;
  const isFavorite = !!profile.isFavorite;
  const label = t(isFavorite ? "company.removeFromFavorites" : "company.addToFavorites");
  return (
    <Tooltip content={label} side="bottom">
      <Button variant="surface" aria-label={label} aria-pressed={isFavorite} disabled={isPending} onClick={() => mutate(!isFavorite)}>
        <Heart size={20} aria-hidden className={isFavorite ? "fill-current text-danger" : undefined} />
        <span className="max-sm:hidden">{t(isFavorite ? "web.loadPage.saved" : "common.save")}</span>
      </Button>
    </Tooltip>
  );
}

// Copies the docket number and says so
export function useCopyDocket(docket?: number | null) {
  const { t } = useTranslation();
  const { toast } = useToast();
  return async () => {
    if (docket == null) return;
    await navigator.clipboard.writeText(String(docket));
    toast.show({ variant: "success", label: t("company.docketCopied") });
  };
}

// The profile's "more" menu: copy docket number, block / unblock
// (mobile: features/company/components/company-actions.tsx)
export function CompanyActionsMenu({ profile, companyName }: { profile?: CompanyProfile; companyName: string }) {
  const { t } = useTranslation();
  const me = useAuthStore((s) => s.user);
  const [isBlockDialogOpen, setIsBlockDialogOpen] = useState(false);
  const companyId = profile?.id ?? "";
  // Our own company can be opened too, but not favorited or blocked
  const isOwn = !!profile && profile.id === me?.id;
  const isBlocked = !!profile?.isBlock;
  const { mutate: setBlocked, isPending: isBlocking } = useBlockCompany();

  const copyDocket = useCopyDocket(profile?.docket);

  const items: MenuItem[] = [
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
            <Button {...p} variant="surface" isIconOnly aria-label={t("company.moreActions")}>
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
