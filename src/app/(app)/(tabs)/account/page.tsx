"use client";

import { Bell, CreditCard, FileText, Info, LifeBuoy, Lock, LogOut, MessageSquare, Moon, Shield, User, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { Alert, SettingsGroup, SettingsRow, Switch } from "@/components/ui";
import { useAppTheme } from "@/contexts/app-theme-context";
import { AccountSummary } from "@/features/account/components/account-summary";
import { DeleteAccountRow } from "@/features/account/components/delete-account-row";
import { LanguageRow } from "@/features/account/components/language-row";
import { ThemePicker } from "@/features/account/components/theme-picker";
import useAppConfig from "@/features/account/hooks/useAppConfig";
import useProfile from "@/features/account/hooks/useProfile";
import useLogout from "@/features/auth/hooks/useLogout";
import { FeedbackDialog } from "@/features/feedback/components/feedback-dialog";
import { useAccountRole } from "@/features/team/hooks/useTeam";
import { canDeleteAccount, canManageTeam, isDispatcher } from "@/features/team/permissions";
import { getEmailUrl } from "@/helpers/utils/contact-links";
import { useAuthStore } from "@/store/auth.store";

// Mobile: app/(tabs)/account.tsx. Profile on top, then the settings groups.
// Push, notification categories and email live on /notifications/settings.
// "Contact us" sends feedback to our team (POST /tickets); a no-op on mobile so far.
export default function AccountPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const { isDark, toggleTheme } = useAppTheme();
  // Set by the admins (GET /app-config); the row shows once there is one
  const supportEmail = useAppConfig().data?.supportEmail;
  const accountRole = useAccountRole();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();
  // Refreshes the stored user so the summary shows current data
  useProfile();
  // Until an admin approves the company, account changes are blocked
  const isPendingApproval = user?.userIsActive === false;

  return (
    <PageContainer>
      <PageHeader title={t("tabs.account")} />
      <AccountSummary />
      {isPendingApproval && <Alert status="warning" title={t("account.pendingApproval")} description={t("account.pendingApprovalDesc")} />}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
        <div className="flex flex-col gap-6">
          <SettingsGroup title={t("account.app")}>
            <LanguageRow />
            <SettingsRow icon={Bell} tone="violet" label={t("account.notifications")} href="/notifications/settings" />
            <SettingsRow
              icon={Moon}
              tone="indigo"
              label={t("account.darkMode")}
              right={<Switch aria-label={t("account.darkMode")} checked={isDark} onCheckedChange={toggleTheme} />}
            />
            <SettingsRow icon={Info} tone="blue" label={t("account.aboutApp")} href="/legal/about" />
          </SettingsGroup>
          <section className="flex flex-col gap-2" aria-labelledby="theme-title">
            <h2 id="theme-title" className="px-1 text-sm text-muted">
              {t("account.theme")}
            </h2>
            <ThemePicker />
          </section>
          <SettingsGroup title={t("account.helpSupport")}>
            <SettingsRow icon={Shield} tone="blue" label={t("account.privacyPolicy")} href="/legal/privacy" />
            <SettingsRow icon={FileText} tone="amber" label={t("account.termsOfUse")} href="/legal/terms" />
            <SettingsRow icon={MessageSquare} tone="teal" label={t("feedback.contactUs")} onClick={() => setIsFeedbackOpen(true)} />
            {supportEmail && <SettingsRow icon={LifeBuoy} tone="green" label={t("account.contactSupport")} value={supportEmail} href={getEmailUrl(supportEmail)} />}
          </SettingsGroup>
        </div>

        <SettingsGroup title={t("tabs.account")}>
          <SettingsRow icon={User} tone="green" label={t("account.accountInfo")} href="/account-info" />
          {canManageTeam(accountRole) && (
            // The API rejects team calls until the company is approved
            <SettingsRow icon={Users} tone="violet" label={t("account.team.title")} href="/team" isDisabled={isPendingApproval} />
          )}
          <SettingsRow icon={Lock} tone="amber" label={t("account.changePassword")} href="/change-password" isDisabled={isPendingApproval} />
          <SettingsRow icon={CreditCard} tone="pink" label={t("account.subscription")} value={t("account.free")} href="/paywall" isDisabled={isDispatcher(accountRole)} />
          <SettingsRow
            icon={LogOut}
            tone="red"
            label={t("account.signOut")}
            isDisabled={isLoggingOut}
            onClick={() => logout(undefined, { onSettled: () => router.replace("/login") })}
          />
          <DeleteAccountRow isDisabled={isPendingApproval || !canDeleteAccount(accountRole)} />
        </SettingsGroup>
      </div>
      <FeedbackDialog isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />
    </PageContainer>
  );
}
