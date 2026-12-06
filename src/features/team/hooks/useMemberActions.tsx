import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { ConfirmDialog, useToast } from "@/components/ui";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useRemoveMember, useResendInvite, useUpdateMember } from "./useTeam";

type Confirm = { kind: "suspend" | "remove"; member: TeamMember } | null;

/**
 * Member actions shared by the team list (swipe actions) and the member profile.
 * Resend/restore/role change run right away; suspend/remove go through a confirmation
 * dialog — render `confirmDialog` once in the screen.
 */
export const useMemberActions = ({ onRemoved }: { onRemoved?: (member: TeamMember) => void } = {}) => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [confirm, setConfirm] = useState<Confirm>(null);

  const resendMutation = useResendInvite();
  const updateMutation = useUpdateMember();
  const removeMutation = useRemoveMember();

  const showError = (label: string) => (error: ApiError) => {
    toast.show({ variant: "danger", label, description: getApiErrorMessage(error, t) });
  };

  const resend = (member: TeamMember) => {
    resendMutation.mutate(member.id, {
      onSuccess: () => {
        toast.show({
          variant: "success",
          label: t("account.team.invitationSent"),
          description: t("account.team.invitationResentDesc", { email: member.email }),
        });
      },
      onError: showError(t("account.team.resendFailed")),
    });
  };

  const reactivate = (member: TeamMember) => {
    updateMutation.mutate(
      { id: member.id, payload: { status: "active" } },
      {
        onSuccess: () => {
          toast.show({ variant: "success", label: t("account.team.memberReactivated") });
        },
        onError: showError(t("account.team.actionFailed")),
      },
    );
  };

  // Takes effect from the member's next request; no new sign-in needed
  const changeRole = (member: TeamMember, role: MemberRole) => {
    if (role === member.role) return;
    updateMutation.mutate(
      { id: member.id, payload: { role } },
      {
        onSuccess: () => {
          toast.show({
            variant: "success",
            label: t("account.team.roleChanged", {
              name: member.fullName,
              role: t(`account.team.roles.${role}`),
            }),
          });
        },
        onError: showError(t("account.team.actionFailed")),
      },
    );
  };

  const requestSuspend = (member: TeamMember) => {
    setConfirm({ kind: "suspend", member });
  };

  const requestRemove = (member: TeamMember) => {
    setConfirm({ kind: "remove", member });
  };

  const onConfirm = () => {
    if (!confirm) return;
    const { kind, member } = confirm;
    if (kind === "suspend") {
      updateMutation.mutate(
        { id: member.id, payload: { status: "disabled" } },
        {
          onSuccess: () => {
            setConfirm(null);
            toast.show({ variant: "default", label: t("account.team.memberSuspended") });
          },
          onError: showError(t("account.team.actionFailed")),
        },
      );
    } else {
      removeMutation.mutate(member.id, {
        onSuccess: () => {
          setConfirm(null);
          onRemoved?.(member);
          toast.show({
            variant: "default",
            label: t("account.team.memberRemoved", { name: member.fullName }),
          });
        },
        onError: showError(t("account.team.actionFailed")),
      });
    }
  };

  const isRemove = confirm?.kind === "remove";
  const name = confirm?.member.fullName ?? "";

  const confirmDialog = (
    <ConfirmDialog
      isOpen={confirm !== null}
      onOpenChange={(open) => !open && setConfirm(null)}
      isDestructive
      isPending={updateMutation.isPending || removeMutation.isPending}
      title={isRemove ? t("account.team.removeTitle", { name }) : t("account.team.suspendTitle", { name })}
      description={isRemove ? t("account.team.removeDesc") : t("account.team.suspendDesc")}
      confirmLabel={isRemove ? t("account.team.remove") : t("account.team.suspend")}
      onConfirm={onConfirm}
    />
  );

  return {
    resend,
    reactivate,
    changeRole,
    requestSuspend,
    requestRemove,
    confirmDialog,
    isResending: resendMutation.isPending,
    // Restore and role change share the PATCH call
    isUpdating: updateMutation.isPending,
  };
};
