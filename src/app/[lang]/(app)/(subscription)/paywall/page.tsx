"use client";

import { Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { Alert, Button, Card, Chip, IconBadge, useToast, type IconTone } from "@/components/ui";
import { PRICE_CURRENCY_SYMBOL } from "@/consts";
import { PLANS, planPrice, type Plan, type PlanId } from "@/features/subscription/plans";
import { cn } from "@/helpers/utils/cn";
import { useAuthStore } from "@/store/auth.store";
import { FEATURES } from "@/consts/features";
import { notFound } from "next/navigation";

// The plan the company is on: everyone is on Free until billing exists
const CURRENT_PLAN: PlanId = "free";
const PLAN_TONES: Record<PlanId, IconTone> = { free: "green", pro: "blue", max: "violet" };

function PlanCard({ plan, price }: { plan: Plan; price: number }) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const isCurrent = plan.id === CURRENT_PLAN;
  const name = t(`account.plans.names.${plan.id}`);
  return (
    <Card padding="lg" className={cn("flex flex-col gap-5 border-2", plan.popular ? "border-accent" : "border-transparent")}>
      <div className="flex items-start gap-3">
        <IconBadge icon={plan.icon} tone={PLAN_TONES[plan.id]} size="lg" />
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="text-lg font-semibold text-foreground">{name}</h2>
          <p className="text-sm text-muted">{t(`account.plans.taglines.${plan.id}`)}</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-baseline gap-1.5">
          <span className="text-2xl font-bold text-foreground tabular-nums">
            {PRICE_CURRENCY_SYMBOL}
            {price}
          </span>
          <span className="text-sm text-muted">{t("account.plans.perMonth")}</span>
        </p>
        {(plan.popular || isCurrent) && (
          <Chip size="sm" variant={plan.popular ? "primary" : "soft"} color={plan.popular ? "accent" : "default"}>
            {t(plan.popular ? "account.plans.popular" : "account.plans.current")}
          </Chip>
        )}
      </div>
      <ul className="flex flex-1 flex-col gap-2.5 border-t border-border/60 pt-5">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5 text-sm text-foreground">
            <Check size={16} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden />
            {t(`account.plans.features.${feature}`)}
          </li>
        ))}
      </ul>
      {isCurrent ? (
        <p className="flex h-12 items-center justify-center text-sm font-medium text-muted">{t("account.plans.currentPlan")}</p>
      ) : (
        // No payments yet: the plans are a preview
        <Button variant={plan.popular ? "primary" : "secondary"} fullWidth onClick={() => toast.show({ label: t("account.plans.comingSoon") })}>
          {t("account.plans.continueWith", { plan: name })}
        </Button>
      )}
    </Card>
  );
}

// Mobile: app/(subscription)/paywall.tsx. The plans side by side; on phones one under the other
export default function PaywallPage() {
  if (!FEATURES.subscription) notFound();
  const { t } = useTranslation();
  const isCombo = useAuthStore((s) => s.user?.companyType === "combo");
  return (
    <PageContainer>
      <PageHeader title={t("account.plans.title")} description={t("account.plans.subtitle")} back={{ href: "/account", label: t("tabs.account") }} />
      {isCombo && <Alert status="accent" title={t("account.plans.comboNote")} />}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {PLANS.map((plan) => (
          <PlanCard key={plan.id} plan={plan} price={planPrice(plan, isCombo)} />
        ))}
      </div>
    </PageContainer>
  );
}
