"use client";

import { BadgeCheck, Building2, Check, Clock, Copy, IdCard, Mail } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Avatar, ButtonLink, Card, Chip, CoverBand } from "@/components/ui";
import { useAccountRole } from "@/features/team/hooks/useTeam";
import { isBusinessAccount } from "@/features/team/permissions";
import { useAuthStore } from "@/store/auth.store";
import { FEATURES } from "@/consts/features";

const COPIED_MS = 2000;

// The company's head card on Account and Account info: a cover, who is signed in and the docket number
// (copies on click). `actions` follow the link to the company's page, `children` sit along the card's foot
export function CompanyHead({ actions, children }: { actions?: ReactNode; children?: ReactNode }) {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const role = useAccountRole();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  // A team member signs in with their own email: show it, not the company's
  const account = user?.account;
  const email = account && account.role !== "business" && account.email ? account.email : user?.businessEmail;
  const hasDocket = user?.docket != null && user.docket !== "";

  const copyDocket = async () => {
    if (!hasDocket) return;
    await navigator.clipboard.writeText(String(user.docket));
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), COPIED_MS);
  };

  return (
    <Card padding="none" className="overflow-hidden border border-border/60">
      <CoverBand />
      <div className="relative -mt-11 flex flex-wrap items-end gap-x-5 gap-y-3 px-4.5 pb-6 max-sm:-mt-10 max-sm:pb-4.5 sm:px-7">
        <span className="relative shrink-0">
          <Avatar name={user?.companyName ?? ""} size="cover" shape="square" color="gradient" />
          {user?.userIsActive && (
            <span
              aria-hidden
              className="absolute -right-2 -bottom-1 flex size-8.5 items-center justify-center rounded-full border-4 border-surface bg-success text-success-foreground"
            >
              <Check size={16} strokeWidth={3} />
            </span>
          )}
        </span>
        <div className="flex min-w-0 flex-1 basis-60 flex-col gap-2 max-sm:basis-full sm:pt-14">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="max-w-full text-2xl font-bold wrap-anywhere text-foreground">{user?.companyName}</h2>
            {user?.userIsActive ? (
              <Chip variant="soft" color="success" size="sm">
                <BadgeCheck size={14} aria-hidden /> {t("account.verified")}
              </Chip>
            ) : (
              user && (
                <Chip variant="soft" color="warning" size="sm">
                  <Clock size={14} aria-hidden /> {t("account.pendingApproval")}
                </Chip>
              )
            )}
            {user?.companyType && (
              <Chip variant="soft" size="sm">
                {t(`account.posts.${user.companyType}`)}
              </Chip>
            )}
            {role && (
              <Chip variant="soft" color="default" size="sm">
                {isBusinessAccount(role) ? t("account.ownerRole") : t(`account.team.roles.${role as MemberRole}`)}
              </Chip>
            )}
          </div>
          <div className="flex flex-wrap gap-x-4.5 gap-y-1.5 text-sm text-muted">
            {email && (
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <Mail size={16} className="shrink-0" aria-hidden />
                <span className="min-w-0 wrap-anywhere">{email}</span>
              </span>
            )}
            {hasDocket && (
              <button
                type="button"
                onClick={copyDocket}
                className="inline-flex w-fit items-center gap-1.5 rounded-md transition-colors hover:text-foreground"
                aria-label={`${t("account.docketNumber", { docket: user.docket })}. ${t("web.copy")}`}
              >
                <IdCard size={16} aria-hidden />
                {t("account.docketNumber", { docket: user.docket })}
                {copied ? <Check size={16} className="text-accent-strong" aria-hidden /> : <Copy size={16} aria-hidden />}
                <span className="sr-only" aria-live="polite">
                  {copied ? t("web.copied") : ""}
                </span>
              </button>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5 empty:hidden max-sm:w-full">
          {FEATURES.accountOverview && user?.id && (
            <ButtonLink href={`/company/${encodeURIComponent(user.id)}`} variant="outline" size="sm" className="max-sm:grow">
              <Building2 size={16} aria-hidden /> {t("account.companyPage")}
            </ButtonLink>
          )}
          {actions}
        </div>
      </div>
      {children}
    </Card>
  );
}
