"use client";

import { ArrowUpRight, Bell, ChartColumn, HandCoins, Plus, Settings, Users, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Avatar, BarChart, Button, ButtonLink, Card, CountBadge, IconBadge, Skeleton, toneFromText, type ChartBar, type IconTone } from "@/components/ui";
import { useFormat, useShortDay } from "@/features/analytics/components/parts";
import { useBoardAnalytics } from "@/features/analytics/hooks/useBoardAnalytics";
import { useUnreadNotificationsCount } from "@/features/notifications/hooks/useNotifications";
import { useMadeOffers, useReceivedOffers } from "@/features/offers/hooks/useOffers";
import { useAccountRole, useTeamMembers } from "@/features/team/hooks/useTeam";
import { canManageTeam, isDispatcher } from "@/features/team/permissions";
import { isAccountApproved } from "@/helpers/utils/account-status";
import { cn } from "@/helpers/utils/cn";
import { useAuthStore } from "@/store/auth.store";
import Link from "@/i18next/navigation";

const CHART_DAYS = 14;
const MAX_FACES = 4;

interface TileProps {
  icon: LucideIcon;
  tone: IconTone;
  title: string;
  hint?: string;
  href: string;
  // Small tiles drop the icon and the arrow on a phone, where two stand side by side
  isSmall?: boolean;
  // Opens once the company is verified
  isDisabled?: boolean;
  children: ReactNode;
  className?: string;
}

// One place of the account with a glimpse of what is in it; the whole card is the link
function Tile({ icon, tone, title, hint, href, isSmall, isDisabled, children, className }: TileProps) {
  return (
    <Card
      padding="lg"
      interactive={!isDisabled}
      className={cn("relative flex min-w-0 flex-col gap-4 border border-border/60 max-sm:p-4", isDisabled && "opacity-(--opacity-disabled)", className)}
    >
      <div className="flex items-center gap-3">
        <IconBadge icon={icon} tone={tone} size="lg" className={cn(isSmall && "max-sm:hidden")} />
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="text-base font-semibold wrap-break-word text-foreground">
            {isDisabled ? (
              title
            ) : (
              <Link href={href} className="outline-none after:absolute after:inset-0 after:rounded-3xl">
                {title}
              </Link>
            )}
          </h2>
          {hint && <p className="text-sm text-muted">{hint}</p>}
        </div>
        <span aria-hidden className={cn("flex size-8 shrink-0 items-center justify-center rounded-full bg-default text-muted", isSmall && "max-sm:hidden")}>
          <ArrowUpRight size={16} />
        </span>
      </div>
      {children}
    </Card>
  );
}

const addDays = (day: string, days: number) => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

function AnalyticsTile({ isApproved, className }: { isApproved: boolean; className?: string }) {
  const { t } = useTranslation();
  const format = useFormat();
  const shortDay = useShortDay();
  const isMyWork = isDispatcher(useAccountRole());
  const companyType = useAuthStore((s) => s.user?.companyType);
  const { data, isLoading, isError, refetch, isRefetching } = useBoardAnalytics("30", undefined, isApproved);

  const showLoads = companyType !== "carrier";
  const showTrucks = companyType !== "customer";
  const posted = (side: AnalyticsSide | undefined, day: string) => side?.byDay?.find((d) => d.date === day)?.posted ?? 0;
  const lastDay = data?.range?.to;
  const days = lastDay ? Array.from({ length: CHART_DAYS }, (_, i) => addDays(lastDay, i - CHART_DAYS + 1)) : [];
  const counts = days.map((day) => ({ day, loads: showLoads ? posted(data?.loads, day) : 0, trucks: showTrucks ? posted(data?.trucks, day) : 0 }));
  const loads = counts.reduce((sum, d) => sum + d.loads, 0);
  const trucks = counts.reduce((sum, d) => sum + d.trucks, 0);
  const bars: ChartBar[] = counts.map((d) => ({
    key: d.day,
    label: shortDay(d.day),
    parts: [
      ...(showLoads ? [{ label: t("account.tiles.loads", { count: d.loads }), value: d.loads, fill: "accent" as const }] : []),
      ...(showTrucks ? [{ label: t("account.tiles.trucks", { count: d.trucks }), value: d.trucks, fill: showLoads ? ("accent-soft" as const) : ("accent" as const) }] : []),
    ],
  }));
  const main = showLoads ? loads : trucks;

  return (
    <Tile
      icon={ChartColumn}
      tone="blue"
      title={t(isMyWork ? "analytics.myWorkTitle" : "analytics.title")}
      hint={t("account.tiles.lastDays", { count: CHART_DAYS })}
      href="/analytics"
      isDisabled={!isApproved}
      className={className}
    >
      {isLoading ? (
        <>
          <Skeleton className="h-8 w-32" />
          <Skeleton className="min-h-30 flex-1 rounded-2xl" />
        </>
      ) : isError ? (
        <div className="relative z-1 flex flex-1 flex-col items-start justify-center gap-3">
          <p className="text-sm text-muted">{t("account.tiles.loadFailed")}</p>
          <Button variant="secondary" size="xs" isLoading={isRefetching} onClick={() => refetch()}>
            {t("common.retry")}
          </Button>
        </div>
      ) : !isApproved || !days.length ? (
        <p className="text-sm text-muted">{t("account.tiles.afterApproval")}</p>
      ) : (
        <>
          <p className="flex flex-wrap items-baseline gap-x-2.5">
            <span className="text-2xl font-bold text-foreground tabular-nums">{format(main)}</span>
            <span className="text-sm text-muted">
              {t(showLoads ? "account.tiles.postedLoads" : "account.tiles.postedTrucks", { count: main })}
              {showLoads && showTrucks && ` ${t("analytics.alsoTrucks", { count: trucks })}`}
            </span>
          </p>
          <BarChart isCompact bars={bars} ticks={[days[0], days[Math.floor(CHART_DAYS / 2)], days[CHART_DAYS - 1]].map(shortDay)} className="relative z-1 grow" />
        </>
      )}
    </Tile>
  );
}

function OffersTile({ isApproved, className }: { isApproved: boolean; className?: string }) {
  const { t } = useTranslation();
  const format = useFormat();
  const companyType = useAuthStore((s) => s.user?.companyType);
  // Customers get offers, carriers make them, combo companies do both: the API answers 403 to the wrong type
  const gets = companyType === "customer" || companyType === "combo";
  const makes = companyType === "carrier" || companyType === "combo";
  const received = useReceivedOffers(undefined, isApproved && gets);
  const made = useMadeOffers(undefined, isApproved && makes);
  const boxes = [
    ...(gets ? [{ key: "received", label: t("offers.received"), query: received }] : []),
    ...(makes ? [{ key: "sent", label: t("offers.sentTab"), query: made }] : []),
  ];
  return (
    <Tile icon={HandCoins} tone="teal" title={t("offers.title")} href="/offers" isSmall isDisabled={!isApproved} className={className}>
      <dl className="mt-auto flex gap-2 max-sm:flex-col max-sm:gap-1.5">
        {boxes.map(({ key, label, query }) => {
          const total = query.data?.pages[0]?.pagination.total;
          return (
            <div
              key={key}
              className="flex min-w-0 flex-auto flex-col-reverse justify-end rounded-2xl bg-default px-2.5 py-2.5 max-sm:flex-row max-sm:items-center max-sm:justify-between max-sm:gap-2 max-sm:py-1.5"
            >
              <dt className="min-w-0 text-sm wrap-break-word text-muted">{label}</dt>
              <dd className="text-xl font-bold text-foreground tabular-nums">{query.isLoading ? <Skeleton className="my-1 h-5 w-6" /> : total == null ? "—" : format(total)}</dd>
            </div>
          );
        })}
      </dl>
    </Tile>
  );
}

function TeamTile({ isApproved }: { isApproved: boolean }) {
  const { t } = useTranslation();
  // The API rejects team calls until the company is approved
  const { data: members, isLoading } = useTeamMembers(isApproved);
  return (
    <Tile icon={Users} tone="violet" title={t("account.team.title")} href="/team" isSmall isDisabled={!isApproved}>
      <div className="mt-auto flex flex-col gap-2">
        {isLoading ? (
          <Skeleton className="h-10 w-28 rounded-full" />
        ) : (
          <div className="flex items-center -space-x-2.5">
            {members?.slice(0, MAX_FACES - 1).map((member) => (
              // The tint is see-through: the card's colour under it keeps the faces apart
              <span key={member.id} className="flex rounded-full bg-surface p-0.5">
                <Avatar name={member.fullName} size="xs" tone={toneFromText(member.fullName)} />
              </span>
            ))}
            <span aria-hidden className="flex rounded-full bg-surface p-0.5">
              <span className="flex size-8 items-center justify-center rounded-full bg-default text-xs font-medium text-muted">
                {members && members.length >= MAX_FACES ? `+${members.length - MAX_FACES + 1}` : <Plus size={16} />}
              </span>
            </span>
          </div>
        )}
        <p className="text-sm text-muted">{members?.length ? t("account.tiles.members", { count: members.length }) : t("account.tiles.inviteTeam")}</p>
      </div>
    </Tile>
  );
}

function NotificationsTile({ className }: { className?: string }) {
  const { t } = useTranslation();
  const unread = useUnreadNotificationsCount();
  return (
    <Card variant="warm" padding="lg" className={cn("relative flex flex-wrap items-center gap-4.5 border border-border/60 max-sm:p-4", className)}>
      <span className="relative shrink-0">
        <span aria-hidden className="flex size-15 items-center justify-center rounded-3xl bg-warning text-warning-foreground">
          <Bell size={28} />
        </span>
        <CountBadge count={unread} className="absolute -top-1.5 -right-1.5 ring-3 ring-surface" />
      </span>
      <div className="flex min-w-0 flex-1 basis-40 flex-col">
        <h2 className="text-base font-semibold text-foreground">
          <Link href="/notifications" className="outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:ring-2 focus-visible:after:ring-focus">
            {unread ? t("account.tiles.unread", { count: unread }) : t("account.tiles.noUnread")}
          </Link>
        </h2>
        <p className="text-sm text-muted">{t("account.tiles.notificationsHint")}</p>
      </div>
      <ButtonLink href="/notifications/settings" variant="outline" size="sm" className="z-1 max-sm:w-full">
        <Settings size={16} aria-hidden /> {t("account.tiles.configure")}
      </ButtonLink>
    </Card>
  );
}

// What is going on in the company, under its head card: posts by day, offers, the team, news
export function AccountTiles() {
  const user = useAuthStore((s) => s.user);
  const role = useAccountRole();
  const isApproved = !!user && isAccountApproved(user);
  const hasTeam = canManageTeam(role);
  return (
    <div className="grid grid-cols-2 gap-3 max-[22.5rem]:grid-cols-1 sm:gap-4 xl:grid-cols-[1.6fr_1fr_1fr]">
      <AnalyticsTile isApproved={isApproved} className="col-span-full xl:col-span-1 xl:row-span-2" />
      <OffersTile isApproved={isApproved} className={cn(!hasTeam && "col-span-full xl:col-span-2")} />
      {hasTeam && <TeamTile isApproved={isApproved} />}
      <NotificationsTile className="col-span-full xl:col-span-2" />
    </div>
  );
}
