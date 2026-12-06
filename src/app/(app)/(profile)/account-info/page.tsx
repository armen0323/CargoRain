"use client";

import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { ErrorState, FormCardSkeleton, Skeleton } from "@/components/ui";
import { ProfileForm } from "@/features/account/components/profile-form";
import useProfile from "@/features/account/hooks/useProfile";

// Mobile: app/(profile)/account-info.tsx
export default function AccountInfoPage() {
  const { t } = useTranslation();
  const { data: profile, isPending, isError, refetch, isRefetching } = useProfile();

  return (
    <PageContainer className="items-center">
      <div className="flex w-full max-w-4xl flex-col gap-6">
        <PageHeader title={t("account.accountInfo")} back={{ href: "/account", label: t("tabs.account") }} />
        {isPending ? (
          <div className="flex flex-col gap-6" aria-busy>
            <FormCardSkeleton fields={6} hasTextArea />
            <FormCardSkeleton fields={3} columns={3} />
            <Skeleton className="h-12 w-28 self-end rounded-3xl" />
          </div>
        ) : isError || !profile ? (
          <ErrorState title={t("account.loadProfileError")} onRetry={() => refetch()} isRetrying={isRefetching} />
        ) : (
          <ProfileForm profile={profile} />
        )}
      </div>
    </PageContainer>
  );
}
