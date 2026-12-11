"use client";

import { Bell, Building2, Clock, Handshake, Package, Sparkles, Trash2, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, Card, CountBadge, Skeleton, Tooltip } from "@/components/ui";
import { useNow } from "@/helpers/hooks/useNow";
import { formatAge } from "@/helpers/utils/cargo-format";
import { cn } from "@/helpers/utils/cn";
import { getNotificationActions, getNotificationHref } from "../notification-target";

const CATEGORY_ICONS: Record<NotificationCategory, LucideIcon> = {
  account: Building2,
  listings: Package,
  matching: Sparkles,
  deals: Handshake,
};

interface NotificationItemProps {
  notification: AppNotification;
  // Marks it read; with `href`, the page also goes there
  onOpen: (notification: AppNotification, href: string | null) => void;
  // Without it there is no delete button
  onDelete?: (notification: AppNotification) => void;
  // Starts with the whole text shown
  isExpanded?: boolean;
}

// One notification: category icon, title, age and the text. One that points at
// a page (a load, a truck, the company) opens it, with small buttons for each page
// it's about (a match: the post and your own one); the others unfold their full text.
// Unread ones have a dot, a bold title and the accent icon.
export function NotificationItem({ notification, onOpen, onDelete, isExpanded: initiallyExpanded = false }: NotificationItemProps) {
  const { t } = useTranslation();
  const now = useNow();
  const [isExpanded, setIsExpanded] = useState(initiallyExpanded);
  const href = getNotificationHref(notification.data);
  const actions = getNotificationActions(notification.data);
  const isUnread = notification.read === false;
  const Icon = (notification.category && CATEGORY_ICONS[notification.category]) || Bell;

  return (
    <Card className="flex items-start gap-4">
      <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-2xl", isUnread ? "bg-accent-soft text-accent-strong" : "bg-default text-muted")}>
        <Icon size={20} aria-hidden />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <button
          type="button"
          aria-expanded={href ? undefined : isExpanded}
          className="flex min-w-0 flex-col gap-1 rounded-lg text-start outline-none focus-visible:ring-2 focus-visible:ring-focus"
          onClick={() => {
            if (isUnread || href) onOpen(notification, href);
            if (!href) setIsExpanded((open) => !open);
          }}
        >
          <span className="flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2">
              {isUnread && <CountBadge variant="dot" label={t("notifications.unread")} />}
              <span className={cn("truncate text-base text-foreground", isUnread ? "font-semibold" : "font-medium")}>{notification.title}</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-muted">
              <Clock size={12} aria-hidden />
              <time dateTime={notification.createdAt} className="tabular-nums">
                {formatAge(notification.createdAt, t, now ?? undefined)}
              </time>
            </span>
          </span>
          <span className={cn("text-sm text-muted", !isExpanded && "line-clamp-2", isExpanded && "whitespace-pre-line")}>{notification.body}</span>
        </button>
        {actions.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {actions.map((action) => (
              <Button key={action.key} variant="secondary" size="xs" onClick={() => onOpen(notification, action.href)}>
                {t(action.labelKey)}
              </Button>
            ))}
          </div>
        )}
      </div>
      {onDelete && (
        <Tooltip content={t("notifications.delete")}>
          <Button variant="ghost" size="xs" isIconOnly aria-label={t("notifications.delete")} onClick={() => onDelete(notification)}>
            <Trash2 size={16} aria-hidden />
          </Button>
        </Tooltip>
      )}
    </Card>
  );
}

export function NotificationItemSkeleton({ hasDelete = true }: { hasDelete?: boolean }) {
  return (
    <Card className="flex items-start gap-4">
      <Skeleton className="size-11 rounded-2xl" />
      <div className="flex flex-1 flex-col gap-2">
        <span className="flex items-center justify-between gap-3">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-3 w-10" />
        </span>
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
      </div>
      {hasDelete && <Skeleton className="size-8 rounded-full" />}
    </Card>
  );
}
