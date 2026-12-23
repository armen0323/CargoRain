"use client";

import { ChartBar, ChartPie, Map, Radio, Share2, Trash2, Truck, Users } from "lucide-react";
import { Fragment, useState } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { Chip, ErrorState, KpiTile, Select, Skeleton, Sparkline, Tabs } from "@/components/ui";
import { AccountLockedCard } from "@/features/account/components/verification-notice";
import {
  AnalyticsCard,
  Lanes,
  Outcomes,
  PostedChart,
  PostedLegend,
  SideHeading,
  SideNote,
  SIDE_ICONS,
  sumCounts,
  TeamRows,
  Trend,
  TruckTypes,
  useFormat,
  useShortDay,
  type PostedDay,
} from "@/features/analytics/components/parts";
import { ANALYTICS_PERIODS, useBoardAnalytics, type AnalyticsPeriod } from "@/features/analytics/hooks/useBoardAnalytics";
import { useAccountRole, useTeamMembers } from "@/features/team/hooks/useTeam";
import { isDispatcher } from "@/features/team/permissions";
import { isAccountApproved } from "@/helpers/utils/account-status";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { cn } from "@/helpers/utils/cn";
import { useAuthStore } from "@/store/auth.store";

const EVERYONE = "all";
const kpiGrid = "grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4";
const mainGrid = "grid grid-cols-1 gap-4 xl:grid-cols-5";
const lowerGrid = "grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3";

function AnalyticsSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy>
      <div className={kpiGrid}>
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-40 rounded-3xl" />
        ))}
      </div>
      <div className={mainGrid}>
        <Skeleton className="h-80 rounded-3xl xl:col-span-3" />
        <Skeleton className="h-80 rounded-3xl xl:col-span-2" />
      </div>
      <div className={lowerGrid}>
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-56 rounded-3xl" />
        ))}
      </div>
    </div>
  );
}

// Loads and trucks per UTC day, joined by date (either side may be missing)
const joinDays = (loads?: AnalyticsSide, trucks?: AnalyticsSide): PostedDay[] => {
  const byDate: Record<string, PostedDay> = {};
  const add = (side: AnalyticsSide | undefined, field: "loads" | "trucks") =>
    side?.byDay?.forEach((day) => {
      byDate[day.date] ??= { date: day.date, loads: 0, trucks: 0 };
      byDate[day.date][field] += day.posted ?? 0;
    });
  add(loads, "loads");
  add(trucks, "trucks");
  return Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date));
};

const isPresent = <T,>(value: T | false | null | undefined): value is T => !!value;

type SideKey = "loads" | "trucks";

// Mobile: app/(profile)/analytics.tsx. The company's own numbers on the board (GET /analytics/board): four headline
// numbers, what was posted each day, where it is now, the busiest directions, truck types and each person's work.
// A dispatcher sees only their own work. Every nested field may be absent: that drops one card, not the page
export default function AnalyticsPage() {
  const { t } = useTranslation();
  const format = useFormat();
  const shortDay = useShortDay();
  const user = useAuthStore((s) => s.user);
  const isApproved = isAccountApproved(user);
  const isMyWork = isDispatcher(useAccountRole());
  // The side a company doesn't work stays at zero: it isn't drawn
  const showLoads = user?.companyType !== "carrier";
  const showTrucks = user?.companyType !== "customer";

  const [period, setPeriod] = useState<AnalyticsPeriod>("30");
  const [memberId, setMemberId] = useState<string>(EVERYONE);
  const [lanesLevel, setLanesLevel] = useState<"city" | "country">("city");
  const isOnePerson = memberId !== EVERYONE;
  const { data, error, isPending, refetch, isRefetching, isPlaceholderData } = useBoardAnalytics(period, isOnePerson ? memberId : undefined, isApproved);
  const { data: members } = useTeamMembers(isApproved && !isMyWork);

  const title = t(isMyWork ? "analytics.myWorkTitle" : "analytics.title");
  if (user && !isApproved) {
    return (
      <PageContainer>
        <PageHeader title={title} />
        <AccountLockedCard />
      </PageContainer>
    );
  }

  // The dates the numbers cover, under the title: "22 Nov – 21 Dec, 2026"
  const range = data?.range && `${shortDay(data.range.from)} – ${shortDay(data.range.to)}, ${data.range.to.slice(0, 4)}`;
  // A main place in the sidebar, as Notifications and Favorites: no way back to Account. The period and the person sit
  // beside the title; on a phone under it, full width
  const header = (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <PageHeader title={title} description={range || undefined} />
      <div className="flex gap-2 max-sm:w-full max-sm:flex-col">
        <Tabs
          aria-label={t("analytics.title")}
          value={period}
          onValueChange={setPeriod}
          items={ANALYTICS_PERIODS.map((value) => ({ value, label: t("analytics.lastDays", { count: Number(value) }) }))}
          fullWidth
          className="sm:w-auto"
        />
        {!isMyWork && !!members?.length && (
          <Select
            aria-label={t("analytics.filterByMember")}
            value={memberId}
            onChange={setMemberId}
            options={[{ value: EVERYONE, label: t("analytics.wholeTeam") }, ...members.map((member) => ({ value: member.id, label: member.fullName }))]}
            className="w-full sm:w-56"
          />
        )}
      </div>
    </div>
  );

  const loads = showLoads ? data?.loads : undefined;
  const trucks = showTrucks ? data?.trucks : undefined;
  const isBoth = showLoads && showTrucks;
  const sideTitle = (key: SideKey) => t(key === "loads" ? "analytics.loadsTitle" : "analytics.trucksTitle");
  const sides = [loads && { key: "loads" as const, side: loads }, trucks && { key: "trucks" as const, side: trucks }].filter(isPresent);
  const days = joinDays(loads, trucks);
  const team = !isOnePerson ? data?.team : null;

  // The side the company works on the accent: loads, or trucks for a carrier
  const heroKey: SideKey = showLoads ? "loads" : "trucks";
  const hero = sumCounts([data?.[heroKey]?.posted]);
  const activeLoads = data?.now?.activeLoads ?? loads?.activeNow ?? 0;
  const activeTrucks = data?.now?.activeTrucks ?? trucks?.activeNow ?? 0;
  // Shares made by other companies; our own people's are in the team list. The company page belongs to no one person
  const shares = sumCounts([loads?.shares, trucks?.shares, !isMyWork && !isOnePerson && data?.profileShares]);
  const deleted = sumCounts([loads?.deleted, trucks?.deleted]);
  const nowParts = [showLoads && t("analytics.laneLoads", { count: activeLoads }), showTrucks && t("analytics.laneTrucks", { count: activeTrucks })].filter(isPresent);

  // Each side's block in a card that may show both; a side with nothing in the period is one quiet line
  const bySide = (hasData: (side: AnalyticsSide) => boolean, render: (key: SideKey, side: AnalyticsSide) => React.ReactNode) =>
    sides.map(({ key, side }) => (
      <Fragment key={key}>
        {hasData(side) ? (
          <>
            {isBoth && <SideHeading>{sideTitle(key)}</SideHeading>}
            {render(key, side)}
          </>
        ) : (
          <SideNote icon={SIDE_ICONS[key]}>{t(key === "loads" ? "analytics.noLoadsPosted" : "analytics.noTrucksPosted")}</SideNote>
        )}
      </Fragment>
    ));
  const outcomeTotal = (side: AnalyticsSide) => (side.outcomes ?? []).reduce((sum, item) => sum + (item.count ?? 0), 0);
  const hasTypes = (side: AnalyticsSide) => (side.truckTypes ?? []).some((item) => item.count > 0);
  const postedTotal = days.reduce((sum, day) => sum + day.loads + day.trucks, 0);
  const busiest = days.reduce<PostedDay | null>((best, day) => (!best || day.loads + day.trucks > best.loads + best.trucks ? day : best), null);

  const content = () => {
    if (isPending) return <AnalyticsSkeleton />;
    if (!data) return <ErrorState title={t("analytics.loadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />;
    return (
      // Dims while another period loads; the old numbers stay
      <div className={cn("flex flex-col gap-4 transition-opacity duration-(--duration-normal)", isPlaceholderData && "opacity-60")} aria-busy={isPlaceholderData}>
        <div className={kpiGrid}>
          <KpiTile
            isAccent
            icon={SIDE_ICONS[heroKey]}
            tone="blue"
            label={t(showLoads ? "analytics.heroLoads" : "analytics.heroTrucks")}
            value={format(hero.count)}
            aside={<Sparkline values={days.slice(-14).map((day) => day[heroKey])} />}
            footer={
              <>
                <Trend count={hero} onAccent />
                {isBoth && <span className="text-xs">{t("analytics.alsoTrucks", { count: trucks?.posted?.count ?? 0 })}</span>}
              </>
            }
          />
          <KpiTile
            icon={Radio}
            tone="green"
            label={t("analytics.onBoardNow")}
            value={format(activeLoads + activeTrucks)}
            footer={
              <Chip size="sm" variant="soft" color="success">
                {nowParts.join(" · ")}
              </Chip>
            }
          />
          <KpiTile icon={Share2} tone="teal" label={t("analytics.sharesKpi")} value={format(shares.count)} footer={<Trend count={shares} />} />
          <KpiTile icon={Trash2} tone="red" label={t("analytics.deleted")} value={format(deleted.count)} footer={<Trend count={deleted} goodWhenUp={false} />} />
        </div>

        <div className={mainGrid}>
          <AnalyticsCard
            icon={ChartBar}
            tone="blue"
            title={t("analytics.postedPer.day")}
            hint={postedTotal > 0 && busiest ? t("analytics.chartSummary", { total: format(postedTotal), day: shortDay(busiest.date) }) : undefined}
            aside={isBoth && postedTotal > 0 ? <PostedLegend /> : undefined}
            className="xl:col-span-3"
          >
            <PostedChart days={days} showLoads={showLoads} showTrucks={showTrucks} />
          </AnalyticsCard>
          {sides.some(({ side }) => side.outcomes) && (
            <AnalyticsCard icon={ChartPie} tone="green" title={t("analytics.whereNow")} className="xl:col-span-2">
              {bySide(
                (side) => outcomeTotal(side) > 0,
                (key, side) => (
                  <Outcomes outcomes={side.outcomes ?? []} caption={sideTitle(key)} />
                ),
              )}
            </AnalyticsCard>
          )}
        </div>

        <div className={lowerGrid}>
          <AnalyticsCard icon={Map} tone="indigo" title={t("analytics.lanesTitle")} hint={t("analytics.lanesHint")}>
            <Tabs
              aria-label={t("analytics.lanesTitle")}
              size="sm"
              value={lanesLevel}
              onValueChange={setLanesLevel}
              items={[
                { value: "city", label: t("analytics.byCity") },
                { value: "country", label: t("analytics.byCountry") },
              ]}
              className="w-fit"
            />
            <Lanes lanes={data.lanes?.[lanesLevel] ?? []} showLoads={showLoads} showTrucks={showTrucks} />
          </AnalyticsCard>
          {sides.some(({ side }) => side.truckTypes) && (
            <AnalyticsCard icon={Truck} tone="violet" title={t("analytics.truckTypesTitle")}>
              {bySide(hasTypes, (_, side) => (
                <TruckTypes shares={side.truckTypes ?? []} />
              ))}
            </AnalyticsCard>
          )}
          {!!team?.length && (
            <AnalyticsCard icon={Users} tone="pink" title={t("analytics.teamTitle")} hint={t("analytics.teamHint")}>
              <TeamRows rows={team} showLoads={showLoads} showTrucks={showTrucks} />
            </AnalyticsCard>
          )}
        </div>
      </div>
    );
  };

  return (
    <PageContainer>
      {header}
      {content()}
    </PageContainer>
  );
}
