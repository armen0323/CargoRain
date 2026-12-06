"use client";

import { Bell, Trash2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, Card, Skeleton, Tooltip } from "@/components/ui";
import { useNow } from "@/helpers/hooks/useNow";
import { formatAge } from "@/helpers/utils/cargo-format";
import { cn } from "@/helpers/utils/cn";

interface NotificationItemProps {
  notification: AppNotification;
  // Opening the text marks it read on the server
  onOpen: (id: string) => void;
  onDelete: (notification: AppNotification) => void;
}

// One notification: icon, title, age and the text (two lines until opened)
export function NotificationItem({ notification, onOpen, onDelete }: NotificationItemProps) {
  const { t } = useTranslation();
  const now = useNow();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Card className="flex items-start gap-4">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong">
        <Bell size={20} aria-hidden />
      </span>
      <button
        type="button"
        aria-expanded={isOpen}
        className="flex min-w-0 flex-1 flex-col gap-1 text-start"
        onClick={() => {
          if (!isOpen) onOpen(notification.id);
          setIsOpen((open) => !open);
        }}
      >
        <span className="flex items-baseline justify-between gap-3">
          <span className="truncate text-base font-semibold text-foreground">{notification.title}</span>
          <time dateTime={notification.createdAt} className="shrink-0 text-xs font-medium text-muted tabular-nums">
            {formatAge(notification.createdAt, t, now ?? undefined)}
          </time>
        </span>
        <span className={cn("text-sm text-muted", !isOpen && "line-clamp-2")}>{notification.body}</span>
      </button>
      <Tooltip content={t("notifications.delete")}>
        <Button variant="ghost" size="xs" isIconOnly aria-label={t("notifications.delete")} onClick={() => onDelete(notification)}>
          <Trash2 size={16} aria-hidden />
        </Button>
      </Tooltip>
    </Card>
  );
}

export function NotificationItemSkeleton() {
  return (
    <Card className="flex items-start gap-4">
      <Skeleton className="size-11 rounded-2xl" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </Card>
  );
}
