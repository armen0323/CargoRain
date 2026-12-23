"use client";

import { ChartColumn, FileText, Info, Lock, LogOut, Mail, MessageSquare, Shield, User, Users } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { SettingsGroup, SettingsRow } from "@/components/ui";
import { FEATURES } from "@/consts/features";
import { AccountSummary } from "@/features/account/components/account-summary";
import { AccountTiles } from "@/features/account/components/account-tiles";
import { CompanyHead } from "@/features/account/components/company-head";
import { DeleteAccountRow } from "@/features/account/components/delete-account-row";
import { LanguageRow } from "@/features/account/components/language-row";
import { PlanCard } from "@/features/account/components/plan-card";
import { ThemePicker } from "@/features/account/components/theme-picker";
import { VerificationAlert } from "@/features/account/components/verification-notice";
import useAppConfig from "@/features/account/hooks/useAppConfig";
import useProfile from "@/features/account/hooks/useProfile";
import useLogout from "@/features/auth/hooks/useLogout";
import { FeedbackDialog } from "@/features/feedback/components/feedback-dialog";
import { NotificationRows } from "@/features/notifications/components/notification-rows";
import { useAccountRole } from "@/features/team/hooks/useTeam";
import { canDeleteAccount, canManageTeam, isDispatcher } from "@/features/team/permissions";
import { isAccountApproved } from "@/helpers/utils/account-status";
import { getEmailUrl } from "@/helpers/utils/contact-links";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "@/i18next/navigation";

// Mobile: app/(tabs)/account.tsx, with the same groups in the same order: the company, the app's
// settings, how it looks, help, then the account itself. On a wide screen the account stands beside
// the app's settings and help
export default function AccountPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const accountRole = useAccountRole();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();
  const supportEmail = useAppConfig().data?.supportEmail;
  // Refreshes the stored user so the summary shows current data
  useProfile();
  // Until an admin approves the company, account changes are blocked
  const isPendingApproval = !isAccountApproved(user);

  return (
    <PageContainer>
      <PageHeader title={t("tabs.account")} />
      {FEATURES.accountOverview ? <AccountSummary /> : <CompanyHead />}
      <VerificationAlert />
      {FEATURES.accountOverview && <AccountTiles />}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
        <SettingsGroup title={t("account.app")}>
          <LanguageRow />
          <NotificationRows />
          <SettingsRow icon={Info} tone="blue" label={t("account.aboutApp")} href="/legal/about" />
        </SettingsGroup>
        <div className="xl:col-span-full xl:row-start-3">
          <ThemePicker />
        </div>
        <SettingsGroup title={t("account.helpSupport")}>
          <SettingsRow icon={MessageSquare} tone="violet" label={t("account.submitFeedback")} onClick={() => setIsFeedbackOpen(true)} />
          {FEATURES.accountOverview && supportEmail && (
            <SettingsRow icon={Mail} tone="green" label={t("account.help.email")} value={supportEmail} href={getEmailUrl(supportEmail)} />
          )}
          <SettingsRow icon={Shield} tone="blue" label={t("account.privacyPolicy")} href="/legal/privacy" />
          <SettingsRow icon={FileText} tone="amber" label={t("account.termsOfUse")} href="/legal/terms" />
        </SettingsGroup>
        <div className="xl:col-start-2 xl:row-span-2 xl:row-start-1">
          {" "}
          <SettingsGroup title={t("tabs.account")}>
            <SettingsRow icon={User} tone="green" label={t("account.accountInfo")} href="/account-info" />
            <SettingsRow icon={Lock} tone="amber" label={t("account.changePassword")} href="/change-password" isDisabled={isPendingApproval} />
            {/* The API rejects team and analytics calls until the company is approved */}
            {canManageTeam(accountRole) && <SettingsRow icon={Users} tone="violet" label={t("account.team.title")} href="/team" isDisabled={isPendingApproval} />}
            <SettingsRow
              icon={ChartColumn}
              tone="blue"
              label={t(isDispatcher(accountRole) ? "analytics.myWorkTitle" : "analytics.title")}
              href="/analytics"
              isDisabled={isPendingApproval}
            />
            <DeleteAccountRow isDisabled={!canDeleteAccount(accountRole)} />
            <SettingsRow
              icon={LogOut}
              tone="red"
              label={t("account.signOut")}
              isDisabled={isLoggingOut}
              onClick={() => logout(undefined, { onSettled: () => router.replace("/login") })}
            />
          </SettingsGroup>
        </div>
        {/* Dispatchers can't subscribe */}
        {FEATURES.subscription && !isDispatcher(accountRole) && <PlanCard />}
      </div>
      <FeedbackDialog isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />
    </PageContainer>
  );
}
