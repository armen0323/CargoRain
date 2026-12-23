"use client";

import { ArrowRight, CircleCheck, Crown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ButtonLink, Card, IconBadge } from "@/components/ui";

const PRO_FEATURES = ["unlimitedPosts", "contacts"] as const;

// The company's plan and what the next one adds. Every company is on Free until payments open
export function PlanCard() {
  const { t } = useTranslation();
  return (
    <Card variant="premium" padding="none" className="flex flex-col gap-4 p-6">
      <div className="flex items-center gap-3.5">
        <IconBadge icon={Crown} tone="gold" size="lg" />
        <div className="flex min-w-0 flex-col">
          <p className="text-sm text-premium-muted">{t("account.plan.current", { plan: t("account.plans.names.free") })}</p>
          <h3 className="text-xl font-bold">{t("account.plan.upgrade", { plan: t("account.plans.names.pro") })}</h3>
        </div>
      </div>
      <ul className="flex flex-col gap-3 text-sm text-premium-muted">
        {PRO_FEATURES.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5">
            <CircleCheck size={18} className="shrink-0 text-gold" aria-hidden />
            {t(`account.plans.features.${feature}`)}
          </li>
        ))}
      </ul>
      <ButtonLink href="/paywall" variant="on-premium" size="sm" fullWidth>
        {t("account.plan.see")} <ArrowRight size={16} aria-hidden />
      </ButtonLink>
    </Card>
  );
}
