"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ConfirmDialog, SettingsRow, useToast } from "@/components/ui";
import useDeleteAccount from "@/features/account/hooks/useDeleteAccount";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { useRouter } from "@/i18next/navigation";

// A row of Account: deletes the company account after a confirmation
// (mobile: features/account/components/delete-account).
export function DeleteAccountRow({ isDisabled }: { isDisabled?: boolean }) {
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
      <SettingsRow
        icon={Trash2}
        tone="red"
        label={t("account.deleteAccount")}
        description={isDisabled ? t("account.deleteAccountOwnerOnly") : undefined}
        isDestructive
        isDisabled={isDisabled}
        onClick={() => setIsOpen(true)}
      />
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
