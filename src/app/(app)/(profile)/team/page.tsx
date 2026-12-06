"use client";

import { UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { MemberStatusChip, RoleChip } from "@/components/cargo";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { Avatar, ButtonLink, EmptyState, ErrorState, StatTile, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableSkeletonRows } from "@/components/ui";
import { MemberActionsMenu } from "@/features/team/components/member-actions-menu";
import { useMemberActions } from "@/features/team/hooks/useMemberActions";
import { useAccountRole, useMyMemberId, useTeamMembers } from "@/features/team/hooks/useTeam";
import { canManageMember, canManageTeam } from "@/features/team/permissions";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { formatShortDate } from "@/helpers/utils/cargo-format";

const STATS = [
  { status: "active", tone: "success" },
  { status: "invited", tone: "warning" },
  { status: "disabled", tone: "danger" },
] as const satisfies { status: MemberStatus; tone: string }[];

const COLUMNS = 5;

// Admins first, then by name
const byRoleThenName = (a: TeamMember, b: TeamMember) => (a.role === b.role ? a.fullName.localeCompare(b.fullName) : a.role === "admin" ? -1 : 1);

// Mobile: app/(profile)/team/index.tsx. The admin / dispatcher groups become
// one table with a role column; swipe actions become a row menu.
export default function TeamPage() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const role = useAccountRole();
  const myMemberId = useMyMemberId();
  const { data: members, isPending, isError, error, refetch, isRefetching } = useTeamMembers();
  const actions = useMemberActions();
  const canInvite = canManageTeam(role);
  const sorted = [...(members ?? [])].sort(byRoleThenName);

  const inviteButton = canInvite && (
    <ButtonLink href="/team/invite">
      <UserPlus size={18} aria-hidden /> {t("account.team.invite")}
    </ButtonLink>
  );

  return (
    <PageContainer>
      <PageHeader title={t("account.team.title")} description={t("account.team.footerNote")} back={{ href: "/account", label: t("tabs.account") }} actions={inviteButton} />
      {isError ? (
        <ErrorState description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />
      ) : !isPending && sorted.length === 0 ? (
        <EmptyState title={t("account.team.emptyTitle")} description={t("account.team.emptyDesc")} />
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3 sm:max-w-xl">
            {STATS.map(({ status, tone }) => (
              <StatTile key={status} tone={tone} value={isPending ? "–" : sorted.filter((m) => m.status === status).length} label={t(`account.team.status.${status}`)} />
            ))}
          </div>
          <Table aria-busy={isPending}>
            <TableHeader>
              <TableRow>
                <TableHead>{t("account.team.fullName")}</TableHead>
                <TableHead>{t("account.team.role")}</TableHead>
                <TableHead>{t("myShipments.status")}</TableHead>
                <TableHead>{t("account.team.invited")}</TableHead>
                <TableHead align="end">
                  <span className="sr-only">{t("account.team.manage")}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isPending ? (
                <TableSkeletonRows rows={4} columns={COLUMNS} />
              ) : (
                sorted.map((member) => {
                  const href = `/team/${member.id}`;
                  return (
                    <TableRow key={member.id} interactive onClick={() => router.push(href)} className="cursor-pointer">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar name={member.fullName} size="sm" color={member.status === "disabled" ? "default" : "accent"} />
                          <div className="flex min-w-0 flex-col">
                            <Link href={href} onClick={(e) => e.stopPropagation()} className="font-medium text-foreground hover:underline">
                              {member.fullName}
                              {member.id === myMemberId && <span className="font-normal text-muted"> ({t("account.team.you")})</span>}
                            </Link>
                            <span className="text-muted">{member.email}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <RoleChip role={member.role} />
                      </TableCell>
                      <TableCell>
                        <MemberStatusChip status={member.status} />
                      </TableCell>
                      <TableCell className="tabular-nums">{formatShortDate(member.invitedAt, i18n.language)}</TableCell>
                      <TableCell align="end" onClick={(e) => e.stopPropagation()}>
                        {canManageMember(role, myMemberId, member) && <MemberActionsMenu member={member} actions={actions} />}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </>
      )}
      {actions.confirmDialog}
    </PageContainer>
  );
}
