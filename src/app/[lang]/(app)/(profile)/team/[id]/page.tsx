"use client";

import { Activity, Calendar, Mail, Phone, type LucideIcon } from "lucide-react";
import { useParams } from "next/navigation";
import { useTranslation } from "react-i18next";
import { MemberStatusChip, RoleChip } from "@/components/cargo";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { Alert, Avatar, ButtonLink, Card, ErrorState, NotFoundState, Menu, Button, Skeleton } from "@/components/ui";
import { getMemberMenuItems } from "@/features/team/components/member-actions-menu";
import { useMemberActions } from "@/features/team/hooks/useMemberActions";
import { useAccountRole, useMyMemberId, useTeamMember } from "@/features/team/hooks/useTeam";
import { canManageMember, inviteExpiresAt } from "@/features/team/permissions";
import { useNow } from "@/helpers/hooks/useNow";
import { getApiErrorMessage, isNotFoundError } from "@/helpers/utils/api-error";
import { formatAge, formatShortDate } from "@/helpers/utils/cargo-format";
import { useRouter } from "@/i18next/navigation";

const HOUR_MS = 3_600_000;

function InfoRow({ icon: Icon, label, value, href }: { icon: LucideIcon; label: string; value: string; href?: string }) {
  return (
    <div className="flex items-center gap-3 py-3">
      <Icon size={18} className="shrink-0 text-muted" aria-hidden />
      <div className="flex min-w-0 flex-col gap-0.5">
        <dt className="text-xs font-medium text-muted">{label}</dt>
        <dd className="truncate text-base text-foreground">
          {href ? (
            <a href={href} className="text-accent-strong hover:underline">
              {value}
            </a>
          ) : (
            value
          )}
        </dd>
      </div>
    </div>
  );
}

// Mobile: app/(profile)/team/[id].tsx
export default function TeamMemberPage() {
  const { id } = useParams<{ id: string }>();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const now = useNow();
  const role = useAccountRole();
  const myMemberId = useMyMemberId();
  const { data: member, isPending, error, refetch, isRefetching } = useTeamMember(id);
  const actions = useMemberActions({ onRemoved: () => router.push("/team") });
  const back = { href: "/team", label: t("account.team.title") };

  if (isPending) {
    return (
      <PageContainer>
        <PageHeader title={<Skeleton className="h-8 w-56" />} back={back} />
        <Card className="flex flex-col gap-4" aria-busy>
          <div className="flex items-center gap-4">
            <Skeleton className="size-16 rounded-full" />
            <div className="flex gap-2">
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="flex items-center gap-3 py-3">
                <Skeleton className="size-4.5 shrink-0" />
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-4 w-40 max-w-full" />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </PageContainer>
    );
  }
  // Removed meanwhile (or a bad link), or the request failed
  if (!member) {
    const notFound = !error || isNotFoundError(error);
    return (
      <PageContainer>
        <PageHeader title={t("account.team.title")} back={back} />
        {notFound ? (
          <NotFoundState
            title={t("account.team.memberNotFound")}
            description={t("web.notFoundLinkDesc")}
            action={
              <ButtonLink href="/team" variant="secondary">
                {t("account.team.title")}
              </ButtonLink>
            }
          />
        ) : (
          <ErrorState description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />
        )}
      </PageContainer>
    );
  }

  // An admin can't suspend, remove or re-role themselves
  const canManage = canManageMember(role, myMemberId, member);
  const firstName = member.fullName.split(" ")[0];
  const hoursLeft = now ? Math.max(0, Math.floor((inviteExpiresAt(member) - now) / HOUR_MS)) : 0;

  return (
    <PageContainer>
      <PageHeader
        title={member.fullName}
        back={back}
        actions={
          canManage && (
            <Menu
              align="end"
              label={t("account.team.manage")}
              items={getMemberMenuItems(member, actions, t)}
              trigger={(p) => (
                <Button {...p} variant="secondary">
                  {t("account.team.manage")}
                </Button>
              )}
            />
          )
        }
      />
      {member.status === "invited" && (
        <Alert
          status="warning"
          title={t("account.team.status.invited")}
          description={hoursLeft > 0 ? t("account.team.pendingNote", { name: firstName, hours: hoursLeft }) : t("account.team.expiredNote", { name: firstName })}
        />
      )}
      {member.status === "disabled" && <Alert status="danger" title={t("account.team.status.disabled")} description={t("account.team.suspendedNote", { name: firstName })} />}

      <Card className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <Avatar name={member.fullName} size="lg" color={member.status === "disabled" ? "default" : "accent"} />
          <div className="flex flex-wrap gap-2">
            <RoleChip role={member.role} />
            <MemberStatusChip status={member.status} />
          </div>
        </div>
        <dl className="grid grid-cols-1 divide-y divide-separator sm:grid-cols-2 sm:divide-y-0">
          <InfoRow icon={Mail} label={t("auth.email")} value={member.email} href={`mailto:${member.email}`} />
          <InfoRow icon={Phone} label={t("account.team.phone")} value={member.phoneNumber} href={`tel:${member.phoneNumber}`} />
          <InfoRow icon={Calendar} label={t("account.team.invited")} value={formatShortDate(member.invitedAt, i18n.language)} />
          {member.lastActiveAt && now && (
            <InfoRow icon={Activity} label={t("account.team.lastActive")} value={t("account.team.ago", { age: formatAge(member.lastActiveAt, t, now) })} />
          )}
        </dl>
      </Card>
      {actions.confirmDialog}
    </PageContainer>
  );
}
