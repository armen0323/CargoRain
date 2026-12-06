"use client";

import { BadgeCheck, Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Avatar, Card, Tooltip } from "@/components/ui";
import { useAuthStore } from "@/store/auth.store";

const COPIED_MS = 2000;

// The profile card on top of Account: company, sign-in email and the docket
// number, which copies on click (mobile: the Surface in app/(tabs)/account.tsx).
export function AccountSummary() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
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
    <Card className="flex items-center gap-4">
      <Avatar name={user?.companyName ?? ""} size="lg" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="flex items-center gap-1.5 text-lg font-medium text-foreground">
          <span className="truncate">{user?.companyName}</span>
          {user?.userIsActive && (
            <Tooltip content={t("account.verified")}>
              <BadgeCheck size={20} className="shrink-0 text-accent-strong" aria-label={t("account.verified")} />
            </Tooltip>
          )}
        </p>
        {email && <p className="truncate text-sm text-muted">{email}</p>}
        {hasDocket && (
          <button
            type="button"
            onClick={copyDocket}
            className="-mx-1 inline-flex w-fit items-center gap-1.5 rounded-md px-1 text-sm text-muted transition-colors hover:text-foreground"
            aria-label={`${t("account.docketNumber", { docket: user.docket })}. ${t("web.copy")}`}
          >
            {t("account.docketNumber", { docket: user.docket })}
            {copied ? <Check size={14} className="text-accent-strong" aria-hidden /> : <Copy size={14} aria-hidden />}
            <span className="sr-only" aria-live="polite">
              {copied ? t("web.copied") : ""}
            </span>
          </button>
        )}
      </div>
    </Card>
  );
}
