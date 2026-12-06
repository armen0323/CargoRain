"use client";

import { Headphones, MoreHorizontal, PauseCircle, PlayCircle, Send, Shield, UserX } from "lucide-react";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import { Button, Menu, Tooltip, type MenuItem } from "@/components/ui";
import type { useMemberActions } from "@/features/team/hooks/useMemberActions";

type MemberActions = ReturnType<typeof useMemberActions>;

// What a manager can do with a member, for their current status (the swipe
// actions and the "Manage" group on mobile). Remove is always last.
export const getMemberMenuItems = (member: TeamMember, actions: MemberActions, t: TFunction): MenuItem[] => {
  const otherRole: MemberRole = member.role === "admin" ? "dispatcher" : "admin";
  const statusItem: MenuItem =
    member.status === "invited"
      ? { key: "resend", icon: <Send size={16} />, label: t("account.team.resendInvitation"), disabled: actions.isResending, onSelect: () => actions.resend(member) }
      : member.status === "active"
        ? { key: "suspend", icon: <PauseCircle size={16} />, label: t("account.team.suspend"), onSelect: () => actions.requestSuspend(member) }
        : { key: "restore", icon: <PlayCircle size={16} />, label: t("account.team.reactivate"), disabled: actions.isUpdating, onSelect: () => actions.reactivate(member) };
  return [
    statusItem,
    {
      key: "role",
      icon: otherRole === "admin" ? <Shield size={16} /> : <Headphones size={16} />,
      label: t("account.team.changeRoleTo", { role: t(`account.team.roles.${otherRole}`) }),
      disabled: actions.isUpdating,
      onSelect: () => actions.changeRole(member, otherRole),
    },
    { key: "remove", icon: <UserX size={16} />, label: t("account.team.remove"), isDestructive: true, separator: true, onSelect: () => actions.requestRemove(member) },
  ];
};

export function MemberActionsMenu({ member, actions }: { member: TeamMember; actions: MemberActions }) {
  const { t } = useTranslation();
  return (
    <Menu
      align="end"
      label={t("account.team.manage")}
      items={getMemberMenuItems(member, actions, t)}
      trigger={(p) => (
        <Tooltip content={t("account.team.manage")}>
          <Button {...p} variant="ghost" size="xs" isIconOnly aria-label={`${t("account.team.manage")}: ${member.fullName}`}>
            <MoreHorizontal size={16} aria-hidden />
          </Button>
        </Tooltip>
      )}
    />
  );
}
