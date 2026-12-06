"use client";

import { CloudOff, RotateCw } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/helpers/utils/cn";
import { Button } from "./button";

interface ErrorStateProps {
  title?: ReactNode;
  description?: ReactNode;
  onRetry?: () => void;
  retryLabel?: string;
  isRetrying?: boolean;
  className?: string;
}

// A list or page that failed to load: what happened and one way out (retry).
// The counterpart of EmptyState; kept static so it never distracts.
export function ErrorState({ title, description, onRetry, retryLabel, isRetrying, className }: ErrorStateProps) {
  const { t } = useTranslation();
  return (
    <div role="alert" className={cn("flex flex-col items-center justify-center px-4 py-10 text-center", className)}>
      <span className="flex size-14 items-center justify-center rounded-full bg-danger-soft text-danger">
        <CloudOff size={24} aria-hidden />
      </span>
      <p className="mt-4 text-lg font-medium text-foreground">{title ?? t("common.error")}</p>
      <p className="mt-1 max-w-(--reading-max-width) text-sm text-muted">{description ?? t("web.loadFailedHint")}</p>
      {onRetry && (
        <Button className="mt-5" size="sm" variant="tertiary" onClick={onRetry} isLoading={isRetrying}>
          <RotateCw size={16} /> {retryLabel ?? t("common.retry")}
        </Button>
      )}
    </div>
  );
}
