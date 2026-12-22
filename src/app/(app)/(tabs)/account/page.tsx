"use client";

import { Info, Lock, LogOut, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { SettingsGroup, SettingsRow } from "@/components/ui";
import { AccountSummary } from "@/features/account/components/account-summary";
import { AccountTiles } from "@/features/account/components/account-tiles";
import { DeleteAccountCard } from "@/features/account/components/delete-account-card";
import { LanguageRow } from "@/features/account/components/language-row";
import { HelpCard, PlanCard } from "@/features/account/components/plan-card";
import { ThemePicker } from "@/features/account/components/theme-picker";
import { VerificationAlert } from "@/features/account/components/verification-notice";
import useProfile from "@/features/account/hooks/useProfile";
import useLogout from "@/features/auth/hooks/useLogout";
import { FeedbackDialog } from "@/features/feedback/components/feedback-dialog";
import { useAccountRole } from "@/features/team/hooks/useTeam";
import { canDeleteAccount, isDispatcher } from "@/features/team/permissions";
import { isAccountApproved } from "@/helpers/utils/account-status";
import { useAuthStore } from "@/store/auth.store";

// Mobile: app/(tabs)/account.tsx. The company on top with its numbers, then what is going on in it
// (posts, offers, team, news), how the site looks, and the account itself beside the plan and help.
// Push, notification categories and email live on /notifications/settings.
// "Contact us" sends feedback to our team (POST /tickets); a no-op on mobile so far.
export default function AccountPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const accountRole = useAccountRole();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();
  // Refreshes the stored user so the summary shows current data
  useProfile();
  // Until an admin approves the company, account changes are blocked
  const isPendingApproval = !isAccountApproved(user);
  // Dispatchers can't subscribe
  const hasPlan = !isDispatcher(accountRole);

  return (
    <PageContainer>
      <PageHeader title={t("tabs.account")} />
      <AccountSummary />
      <VerificationAlert />
      <AccountTiles />
      <ThemePicker />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.35fr_1fr]">
        <SettingsGroup isSection title={t("account.security")}>
          <SettingsRow icon={User} tone="green" label={t("account.accountInfo")} description={t("account.rows.accountInfo")} href="/account-info" />
          <SettingsRow
            icon={Lock}
            tone="amber"
            label={t("account.changePassword")}
            description={t("account.rows.password")}
            href="/change-password"
            isDisabled={isPendingApproval}
          />
          <LanguageRow />
          <SettingsRow icon={Info} tone="indigo" label={t("account.aboutApp")} description={t("account.rows.about")} href="/legal/about" />
          <SettingsRow
            icon={LogOut}
            tone="red"
            label={t("account.signOut")}
            description={t("account.rows.signOut")}
            isDisabled={isLoggingOut}
            onClick={() => logout(undefined, { onSettled: () => router.replace("/login") })}
          />
        </SettingsGroup>

        <section className="flex min-w-0 flex-col gap-3" aria-labelledby="plan-title">
          <h2 id="plan-title" className="text-lg font-semibold text-foreground">
            {t(hasPlan ? "account.plan.title" : "account.helpSupport")}
          </h2>
          <div className="flex flex-1 flex-col gap-4">
            {hasPlan && <PlanCard />}
            <HelpCard onContact={() => setIsFeedbackOpen(true)} />
          </div>
        </section>
      </div>

      <DeleteAccountCard isDisabled={!canDeleteAccount(accountRole)} />
      <nav aria-label={t("account.helpSupport")} className="flex flex-wrap gap-x-5 gap-y-2 px-1 text-sm text-muted">
        <Link href="/legal/privacy" className="transition-colors hover:text-foreground">
          {t("account.privacyPolicy")}
        </Link>
        <Link href="/legal/terms" className="transition-colors hover:text-foreground">
          {t("account.termsOfUse")}
        </Link>
      </nav>
      <FeedbackDialog isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />
    </PageContainer>
  );
}
