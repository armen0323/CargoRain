"use client";

import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { ErrorState, FormCardSkeleton, Skeleton } from "@/components/ui";
import { CompanyHead } from "@/features/account/components/company-head";
import { ProfileForm } from "@/features/account/components/profile-form";
import { VerificationAlert } from "@/features/account/components/verification-notice";
import useProfile from "@/features/account/hooks/useProfile";
import { useAuthStore } from "@/store/auth.store";
import { FEATURES } from "@/consts/features";

// Mobile: app/(profile)/account-info.tsx. Opens with the same head card as Account
export default function AccountInfoPage() {
  const { t } = useTranslation();
  const { data: profile, isPending, isError, refetch, isRefetching } = useProfile();
  // The payment card is only for companies that post loads (known from the session before the profile loads)
  const postsLoads = useAuthStore((s) => s.user?.companyType) !== "carrier" && FEATURES.companyPaymentTerms;

  return (
    <PageContainer>
      <PageHeader title={t("account.accountInfo")} back={{ href: "/account", label: t("tabs.account") }} />
      <CompanyHead />
      <VerificationAlert />
      {isPending ? (
        <div className="flex flex-col gap-4" aria-busy>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.35fr_1fr]">
            <FormCardSkeleton fields={4} hasTextArea />
            <Skeleton className="h-96 rounded-3xl" />
          </div>
          <FormCardSkeleton fields={3} columns={3} />
          {postsLoads && <Skeleton className="h-44 rounded-3xl" />}
        </div>
      ) : isError || !profile ? (
        <ErrorState title={t("account.loadProfileError")} onRetry={() => refetch()} isRetrying={isRefetching} />
      ) : (
        <ProfileForm profile={profile} />
      )}
    </PageContainer>
  );
}
