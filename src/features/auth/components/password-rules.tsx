"use client";

import { Check, Circle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Chip, StrengthMeter, type StrengthLevel } from "@/components/ui";
import { cn } from "@/helpers/utils/cn";
import { PASSWORD_RULES, type PasswordRule } from "@/schema/auth.schema";

const RULES = Object.keys(PASSWORD_RULES) as PasswordRule[];

// Live checklist that ticks off each password rule as the user types
// (mobile: features/auth/components/signup/password-rules.tsx)
export function PasswordRules({ password, id }: { password: string; id?: string }) {
  const { t } = useTranslation();
  return (
    <ul id={id} className="grid grid-cols-1 gap-2 rounded-2xl bg-surface-secondary p-4 sm:grid-cols-2">
      {RULES.map((rule) => {
        const isMet = PASSWORD_RULES[rule](password);
        return (
          <li key={rule} className="flex items-center gap-3">
            <span
              aria-hidden
              className={cn(
                "flex size-5 shrink-0 items-center justify-center rounded-full transition-colors duration-(--duration-fast)",
                isMet ? "bg-success text-success-foreground" : "border border-muted/40",
              )}
            >
              {isMet && <Check size={12} strokeWidth={3} />}
            </span>
            <span className={cn("text-sm", isMet ? "text-foreground" : "text-muted")}>
              {t(`auth.passwordRules.${rule}`)}
              <span className="sr-only">{isMet ? " ✓" : ""}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

// The same rules as a strength meter with a chip for each (Change password)
export function PasswordStrength({ password }: { password: string }) {
  const { t } = useTranslation();
  const met = RULES.filter((rule) => PASSWORD_RULES[rule](password));
  const level: StrengthLevel = met.length === RULES.length ? "strong" : met.length > 2 ? "medium" : "weak";
  return (
    <div className="flex flex-col gap-3">
      <StrengthMeter value={met.length} max={RULES.length} level={level} label={t("auth.security.strength")} levelLabel={password ? t(`auth.security.${level}`) : undefined} />
      <ul className="flex flex-wrap gap-2">
        {RULES.map((rule) => {
          const isMet = met.includes(rule);
          return (
            <li key={rule}>
              <Chip variant="soft" size="sm" color={isMet ? "success" : "default"}>
                {isMet ? <Check size={14} aria-hidden /> : <Circle size={12} aria-hidden />}
                {t(`auth.passwordRules.${rule}`)}
                <span className="sr-only">{isMet ? " ✓" : ""}</span>
              </Chip>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
