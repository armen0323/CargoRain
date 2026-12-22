"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, Card, ConfirmDialog, IconBadge, useToast } from "@/components/ui";
import useDeleteAccount from "@/features/account/hooks/useDeleteAccount";
import { getApiErrorMessage } from "@/helpers/utils/api-error";

// The last card on Account: deletes the company account after a confirmation
// (mobile: features/account/components/delete-account).
export function DeleteAccountCard({ isDisabled }: { isDisabled?: boolean }) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const { mutate: deleteAccount, isPending } = useDeleteAccount();

  const confirm = () =>
    deleteAccount(undefined, {
      onSuccess: () => {
        setIsOpen(false);
        router.replace("/login");
        toast.show({ variant: "default", label: t("account.accountDeleted") });
      },
      onError: (error) => toast.show({ variant: "danger", label: t("account.deleteAccountFailed"), description: getApiErrorMessage(error, t) }),
    });

  return (
    <>
      <Card variant="danger" className="flex flex-wrap items-center gap-4 sm:px-5">
        <IconBadge icon={Trash2} tone="red" size="lg" />
        <div className="flex min-w-0 flex-1 basis-44 flex-col">
          <h2 className="text-base font-semibold text-danger-soft-foreground">{t("account.deleteAccount")}</h2>
          <p className="text-sm text-muted">{t(isDisabled ? "account.deleteAccountOwnerOnly" : "account.deleteAccountHint")}</p>
        </div>
        <Button variant="danger-soft" size="sm" className="max-sm:w-full" disabled={isDisabled} onClick={() => setIsOpen(true)}>
          {t("common.delete")}
        </Button>
      </Card>
      <ConfirmDialog
        isOpen={isOpen}
        onOpenChange={(open) => !isPending && setIsOpen(open)}
        title={t("account.deleteAccountTitle")}
        description={t("account.deleteAccountDesc")}
        confirmLabel={t("common.delete")}
        isDestructive
        isPending={isPending}
        onConfirm={confirm}
      />
    </>
  );
}
