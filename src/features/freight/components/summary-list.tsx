"use client";

import { ChevronRight, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

export interface SummaryItem {
  icon: LucideIcon;
  label: string;
  value: string;
  onEdit: () => void;
}

// The last step's recap; each row jumps back to its step (mobile: price-step SummaryRow)
export function SummaryList({ items }: { items: SummaryItem[] }) {
  const { t } = useTranslation();
  return (
    <section className="flex flex-col gap-2">
      <h3 className="px-1.5 text-xs font-medium tracking-wide text-muted uppercase">{t("load.summary")}</h3>
      <ul className="divide-y divide-separator overflow-hidden rounded-2xl bg-surface-secondary">
        {items.map(({ icon: Icon, label, value, onEdit }) => (
          <li key={label}>
            <button type="button" onClick={onEdit} className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-tertiary">
              <Icon size={18} className="shrink-0 text-muted" aria-hidden />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-xs font-medium text-muted">{label}</span>
                <span className="truncate text-sm text-foreground">{value || "—"}</span>
              </span>
              <span className="sr-only">{t("common.edit")}</span>
              <ChevronRight size={16} className="shrink-0 text-muted" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
