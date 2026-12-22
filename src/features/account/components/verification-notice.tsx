"use client";

import { Clock, Mail } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Alert, Button, Card, Dialog } from "@/components/ui";
import { getAccountLock, getPendingVerification } from "@/helpers/utils/account-status";
import { useAuthStore } from "@/store/auth.store";

// While the company isn't verified: our team is checking it, or asked for more information, with
// its question as written. Nothing once verified (mobile: pending-approval-banner.tsx)
export function VerificationAlert() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const pending = getPendingVerification(user);
  if (!pending) return null;
  if (pending.status === "INFO_REQUIRED") {
    return (
      <Alert
        status="warning"
        title={t("account.infoRequired")}
        description={
          pending.reason ? (
            <>
              <span className="block wrap-break-word whitespace-pre-line text-foreground">{pending.reason}</span>
              <span className="mt-1 block">{t("account.infoRequiredHint")}</span>
            </>
          ) : (
            t("account.infoRequiredDesc")
          )
        }
      />
    );
  }
  return <Alert status="accent" title={t("account.pendingApproval")} description={t("account.pendingApprovalDesc")} />;
}

// In place of a screen that opens once the company is verified (company search, posting, analytics)
export function AccountLockedCard({ description }: { description?: string }) {
  const { t } = useTranslation();
  const needsInfo = useAuthStore((s) => getAccountLock(s.user) === "INFO_REQUIRED");
  const Icon = needsInfo ? Mail : Clock;
  return (
    <Card padding="lg" className="flex flex-col items-center gap-3 px-6 py-14 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-accent-soft text-accent-strong">
        <Icon size={26} aria-hidden />
      </span>
      <h2 className="text-lg font-medium text-foreground">{t(needsInfo ? "account.infoRequired" : "load.accountUnderReviewTitle")}</h2>
      <p className="max-w-(--reading-max-width) text-sm text-muted">{needsInfo ? t("account.infoRequiredDesc") : (description ?? t("account.pendingApprovalDesc"))}</p>
    </Card>
  );
}

// Why an unverified company can't post yet: opened by the add load / add truck buttons
export function PostingLockedDialog({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  const { t } = useTranslation();
  const needsInfo = useAuthStore((s) => getAccountLock(s.user) === "INFO_REQUIRED");
  // What this company posts: customers loads, carriers trucks, combo both
  const companyType = useAuthStore((s) => s.user?.companyType ?? "customer");
  const Icon = needsInfo ? Mail : Clock;
  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={
        <span className="flex flex-col gap-3">
          <span className="flex size-11 items-center justify-center rounded-full bg-accent-soft text-accent-strong">
            <Icon size={20} aria-hidden />
          </span>
          {t(needsInfo ? "account.infoRequired" : "load.accountUnderReviewTitle")}
        </span>
      }
      description={t(needsInfo ? "account.infoRequiredDesc" : `load.postingLockedDesc.${companyType}`)}
    >
      <Button fullWidth onClick={() => onOpenChange(false)}>
        {t("common.ok")}
      </Button>
    </Dialog>
  );
}
