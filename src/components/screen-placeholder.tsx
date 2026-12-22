"use client";

import { Hourglass } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { ButtonLink, EmptyState, IconBadge } from "@/components/ui";

interface ScreenPlaceholderProps {
  // i18n key of the page's title
  titleKey: string;
  back?: { href: string; labelKey: string };
}

// Stand-in for a screen that hasn't been built yet: "Coming soon" and a way on
export function ScreenPlaceholder({ titleKey, back }: ScreenPlaceholderProps) {
  const { t } = useTranslation();
  return (
    <PageContainer>
      <PageHeader title={t(titleKey)} back={back && { href: back.href, label: t(back.labelKey) }} />
      <EmptyState
        icon={<IconBadge icon={Hourglass} tone="blue" size="xl" />}
        title={t("web.comingSoon.title")}
        description={t("web.comingSoon.description")}
        action={
          <ButtonLink href="/board" variant="secondary">
            {t("web.comingSoon.action")}
          </ButtonLink>
        }
      />
    </PageContainer>
  );
}
