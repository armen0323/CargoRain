"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { RoutePill } from "@/components/cargo";
import { Button, ButtonLink, Card, CountBadge, IconBadge, Skeleton, Tooltip } from "@/components/ui";
import { useNow } from "@/helpers/hooks/useNow";
import { formatAge } from "@/helpers/utils/cargo-format";
import { cn } from "@/helpers/utils/cn";
import { getNotificationKind, KIND_LOOKS, parseRoute } from "../notification-kind";
import { getNotificationActions, getNotificationHref } from "../notification-target";
import Link from "@/i18next/navigation";

interface NotificationItemProps {
  notification: AppNotification;
  // Opened or unfolded: time to mark it read
  onOpen: (notification: AppNotification) => void;
  // Without it there is no delete button
  onDelete?: (notification: AppNotification) => void;
  // Starts with the whole text shown
  isExpanded?: boolean;
}

// One notification: an icon in the colour of what it's about, title, age, then the route
// (a match) or the text, and a button for each page it's about (a match: the post and your
// own one). The whole card opens the main page; one without a page unfolds its full text.
// Unread ones have an accent border, a dot and a bolder title.
export function NotificationItem({ notification, onOpen, onDelete, isExpanded: initiallyExpanded = false }: NotificationItemProps) {
  const { t } = useTranslation();
  const now = useNow();
  const [isExpanded, setIsExpanded] = useState(initiallyExpanded);
  const href = getNotificationHref(notification.data);
  const actions = getNotificationActions(notification.data);
  const isUnread = notification.read === false;
  const { icon, tone } = KIND_LOOKS[getNotificationKind(notification)];
  const route = parseRoute(notification.body, t("truck.anyDirection"));
  // The title's link covers the card; buttons stand above it
  const titleClass = "text-start outline-none after:absolute after:inset-0 after:rounded-3xl after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-focus";
  const time = (
    <time dateTime={notification.createdAt} className={cn("shrink-0 text-xs font-medium whitespace-nowrap tabular-nums", isUnread ? "text-accent-strong" : "text-muted")}>
      {now != null ? t("web.boardPage.posted", { age: formatAge(notification.createdAt, t, now) }) : " "}
    </time>
  );

  return (
    <Card
      className={cn(
        "relative grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-3 border transition-[box-shadow,border-color] duration-(--duration-normal) ease-out hover:shadow-card-hover sm:gap-x-4 sm:gap-y-2.5",
        isUnread ? "border-accent/40 hover:border-accent/60" : "border-border/60 hover:border-accent/40",
      )}
    >
      <span className="relative flex size-fit sm:row-span-2">
        <IconBadge icon={icon} tone={tone} size="lg" />
        {isUnread && <CountBadge variant="dot" tone="accent" label={t("notifications.unread")} className="absolute -top-0.5 -right-0.5 ring-2 ring-surface" />}
      </span>
      <div className="flex min-w-0 items-start gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pt-0.5">
          <h3 className={cn("min-w-0 text-base text-foreground", isUnread ? "font-semibold" : "font-medium")}>
            {href ? (
              <Link href={href} className={titleClass} onClick={() => onOpen(notification)}>
                {notification.title}
              </Link>
            ) : (
              <button
                type="button"
                aria-expanded={isExpanded}
                className={titleClass}
                onClick={() => {
                  onOpen(notification);
                  setIsExpanded((open) => !open);
                }}
              >
                {notification.title}
              </button>
            )}
          </h3>
          {time}
        </div>
        {onDelete && (
          <Tooltip content={t("notifications.delete")} className="relative z-10 -my-0.5 -mr-1 shrink-0">
            <Button variant="ghost" size="xs" isIconOnly aria-label={t("notifications.delete")} onClick={() => onDelete(notification)}>
              <Trash2 size={16} aria-hidden />
            </Button>
          </Tooltip>
        )}
      </div>
      <div className="col-span-2 flex min-w-0 flex-wrap items-center justify-between gap-3 sm:col-span-1 sm:col-start-2">
        {route ? (
          <RoutePill from={route.from} to={route.to} />
        ) : (
          <p className={cn("min-w-0 text-sm text-muted", isExpanded ? "whitespace-pre-line" : "line-clamp-2")}>{notification.body}</p>
        )}
        {actions.length > 0 && (
          <div className="relative z-10 flex flex-wrap gap-2">
            {actions.map((action, i) => (
              <ButtonLink key={action.key} href={action.href} variant={i === 0 ? "accent-soft" : "outline"} size="sm" onClick={() => onOpen(notification)}>
                {t(action.labelKey)}
              </ButtonLink>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}

export function NotificationItemSkeleton({ hasDelete = true }: { hasDelete?: boolean }) {
  return (
    <Card className="flex items-start gap-3 border border-border/60 sm:gap-4">
      <Skeleton className="size-11 rounded-2xl" />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <span className="flex items-center justify-between gap-3">
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-3 w-14" />
        </span>
        <span className="flex flex-wrap items-center justify-between gap-3">
          <Skeleton className="h-9 w-56 max-w-full rounded-2xl" />
          <Skeleton className="h-10 w-36 rounded-3xl" />
        </span>
      </div>
      {hasDelete && <Skeleton className="size-8 rounded-full" />}
    </Card>
  );
}
