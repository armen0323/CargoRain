"use client";

import { Clock, Info, Lock } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

// In place of the company name while the user's own company is under review
export function CompanyLockedNotice() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      {/* One line, as on mobile: the text truncates on narrow cards, the full sentence is in the dialog */}
      <button type="button" onClick={() => setIsOpen(true)} className="relative z-10 flex w-full min-w-0 items-center gap-1.5 text-xs text-muted hover:text-foreground">
        <Lock size={13} className="shrink-0" aria-hidden />
        <span className="min-w-0 truncate">{t("load.companyHidden")}</span>
        <Info size={13} className="shrink-0" aria-hidden />
      </button>
      <Dialog
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        title={
          <span className="flex flex-col gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-accent-soft text-accent">
              <Clock size={20} aria-hidden />
            </span>
            {t("load.accountUnderReviewTitle")}
          </span>
        }
        description={t("load.accountUnderReviewDesc")}
      >
        <Button fullWidth onClick={() => setIsOpen(false)}>
          {t("common.ok")}
        </Button>
      </Dialog>
    </>
  );
}
