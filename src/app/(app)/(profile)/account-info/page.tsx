"use client";

import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { Card, ErrorState, FormCardSkeleton, Skeleton } from "@/components/ui";
import { ProfileForm } from "@/features/account/components/profile-form";
import useProfile from "@/features/account/hooks/useProfile";
import { useAuthStore } from "@/store/auth.store";

// Mobile: app/(profile)/account-info.tsx
export default function AccountInfoPage() {
  const { t } = useTranslation();
  const { data: profile, isPending, isError, refetch, isRefetching } = useProfile();
  // The payment card is only for companies that post loads (known from the session before the profile loads)
  const postsLoads = useAuthStore((s) => s.user?.companyType) !== "carrier";

  return (
    <PageContainer size="form">
      <PageHeader title={t("account.accountInfo")} back={{ href: "/account", label: t("tabs.account") }} />
      {isPending ? (
        <div className="flex flex-col gap-6" aria-busy>
          <FormCardSkeleton fields={8} hasTextArea />
          <FormCardSkeleton fields={3} columns={3} />
          {postsLoads && (
            <Card className="flex flex-col gap-5" aria-hidden>
              <Skeleton className="h-6 w-32" />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Skeleton className="h-18 rounded-3xl" />
                <Skeleton className="h-18 rounded-3xl" />
              </div>
            </Card>
          )}
          <Skeleton className="h-12 w-28 self-end rounded-3xl" />
        </div>
      ) : isError || !profile ? (
        <ErrorState title={t("account.loadProfileError")} onRetry={() => refetch()} isRetrying={isRefetching} />
      ) : (
        <ProfileForm profile={profile} />
      )}
    </PageContainer>
  );
}
