"use client";

import { ArrowRight, Building2, Headphones, Package, Truck, UserX, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Avatar, BarChart, BarRow, Card, ChartLegend, DonutChart, IconBadge, TonePill, TrendChip, type ChartFill, type IconTone } from "@/components/ui";
import { cn } from "@/helpers/utils/cn";
import { formatNumber, getTruckTypeLabel } from "@/helpers/utils/cargo-format";

export const useFormat = () => {
  const { i18n } = useTranslation();
  return (value: number) => formatNumber(value, i18n.language);
};

const toShare = (percent: number | null | undefined) => (percent == null ? "—" : `${Math.round(percent)}%`);

// "14 Dec" from our own short month names; the API's days are UTC
export const useShortDay = () => {
  const { t } = useTranslation();
  const months = t("web.datePicker.monthsShort").split(",");
  return (day: string) => {
    const date = new Date(`${day}T00:00:00Z`);
    return `${date.getUTCDate()} ${months[date.getUTCMonth()]}`;
  };
};

interface AnalyticsCardProps {
  icon: LucideIcon;
  tone: IconTone;
  title: string;
  // A short line under the title
  hint?: ReactNode;
  // At the title's end: a legend
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function AnalyticsCard({ icon, tone, title, hint, aside, children, className }: AnalyticsCardProps) {
  return (
    <Card padding="lg" className={cn("flex min-w-0 flex-col gap-4 border border-border/60 max-sm:p-4", className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 items-center gap-3">
          <IconBadge icon={icon} tone={tone} />
          <div className="flex min-w-0 flex-col">
            <h2 className="text-base font-semibold text-foreground">{title}</h2>
            {hint && <p className="text-xs text-muted">{hint}</p>}
          </div>
        </div>
        {aside}
      </div>
      {children}
    </Card>
  );
}

const Nothing = ({ children }: { children: ReactNode }) => <p className="text-sm text-muted">{children}</p>;

// A side the company works on but posted nothing for in the period: one quiet line, not an empty block
export function SideNote({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 rounded-2xl bg-background-secondary px-3.5 py-2.5 text-xs text-muted">
      <Icon size={16} className="shrink-0" aria-hidden />
      {children}
    </p>
  );
}

export const SIDE_ICONS = { loads: Package, trucks: Truck } as const;

// Against the period right before. A rise is good for posts, a drop for deletions
export function Trend({ count, goodWhenUp = true, onAccent }: { count: AnalyticsCount; goodWhenUp?: boolean; onAccent?: boolean }) {
  const { t } = useTranslation();
  const { change, changePercent } = count;
  const sign = change > 0 ? "+" : "";
  const text =
    change === 0 ? t("analytics.sameAsBefore") : t("analytics.changeVsPrevious", { value: changePercent == null ? `${sign}${change}` : `${sign}${Math.round(changePercent)}%` });
  return <TrendChip change={change} text={text} isGood={change > 0 === goodWhenUp} onAccent={onAccent} />;
}

// Several counts as one: the change in percent only when the period before had some
export const sumCounts = (counts: (AnalyticsCount | undefined | false)[]): AnalyticsCount => {
  const present = counts.filter((count): count is AnalyticsCount => !!count);
  const count = present.reduce((sum, item) => sum + item.count, 0);
  const previousCount = present.reduce((sum, item) => sum + item.previousCount, 0);
  const change = count - previousCount;
  return { count, previousCount, change, changePercent: previousCount ? (change / previousCount) * 100 : null };
};

export interface PostedDay {
  date: string;
  loads: number;
  trucks: number;
}

// Posted per day; a company that posts both: loads at the bottom, trucks on top
export function PostedChart({ days, showLoads, showTrucks }: { days: PostedDay[]; showLoads: boolean; showTrucks: boolean }) {
  const { t } = useTranslation();
  const shortDay = useShortDay();
  if (!days.some((day) => day.loads + day.trucks > 0)) return <Nothing>{t("analytics.nothingPosted")}</Nothing>;
  const isBoth = showLoads && showTrucks;
  const last = days.length - 1;
  const ticks = [...new Set([0, Math.round(last / 3), Math.round((last * 2) / 3), last])].map((index) => shortDay(days[index].date));
  return (
    <BarChart
      className="flex-1"
      ticks={ticks}
      bars={days.map((day) => ({
        key: day.date,
        label: shortDay(day.date),
        parts: [
          ...(showLoads ? [{ label: t("analytics.laneLoads", { count: day.loads }), value: day.loads, fill: "accent" as ChartFill }] : []),
          ...(showTrucks ? [{ label: t("analytics.laneTrucks", { count: day.trucks }), value: day.trucks, fill: (isBoth ? "accent-soft" : "accent") as ChartFill }] : []),
        ],
      }))}
    />
  );
}

export function PostedLegend() {
  const { t } = useTranslation();
  return (
    <ChartLegend
      items={[
        { label: t("analytics.loadsTitle"), fill: "accent" },
        { label: t("analytics.trucksTitle"), fill: "accent-soft" },
      ]}
    />
  );
}

const OUTCOME_FILLS: Record<string, ChartFill> = { onBoard: "success", frozen: "warning", deleted: "danger" };

// Where the period's posts are now: a ring with the total, and one row per state
export function Outcomes({ outcomes, caption }: { outcomes: AnalyticsShare[]; caption: string }) {
  const { t } = useTranslation();
  const format = useFormat();
  const total = outcomes.reduce((sum, item) => sum + (item.count ?? 0), 0);
  return (
    <div className="flex items-center gap-5 max-[23.4rem]:flex-col max-[23.4rem]:items-stretch">
      <DonutChart
        value={format(total)}
        caption={caption}
        className="max-[23.4rem]:self-center"
        parts={outcomes.map((item) => ({ key: item.key, value: item.count ?? 0, fill: OUTCOME_FILLS[item.key] ?? "muted" }))}
      />
      <dl className="flex min-w-0 flex-1 flex-col gap-2.5">
        {outcomes.map((item) => (
          <div key={item.key} className="flex items-center gap-2 text-sm">
            <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", OUTCOME_DOTS[OUTCOME_FILLS[item.key] ?? "muted"])} />
            <dt className="min-w-0 flex-1 wrap-break-word text-foreground">{t(`analytics.outcomes.${item.key}`, { defaultValue: item.key })}</dt>
            <dd className="flex items-center gap-2">
              <span className="font-semibold text-foreground tabular-nums">{format(item.count)}</span>
              <span className="w-10 text-right text-xs text-muted tabular-nums">{toShare(item.percent)}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const OUTCOME_DOTS: Partial<Record<ChartFill, string>> = { success: "bg-success", warning: "bg-warning", danger: "bg-danger", muted: "bg-muted" };

// How the period's posts split by truck type, biggest first
export function TruckTypes({ shares }: { shares: AnalyticsShare[] }) {
  const { t } = useTranslation();
  const format = useFormat();
  const rows = shares.filter((item) => item.count > 0).sort((a, b) => b.count - a.count);
  if (!rows.length) return <Nothing>{t("analytics.nothingPosted")}</Nothing>;
  return (
    <div className="flex flex-col gap-3">
      {rows.map((row) => (
        <BarRow key={row.key} label={getTruckTypeLabel(row.key, t)} value={format(row.count)} share={toShare(row.percent)} ratio={row.count / rows[0].count} fill="accent" />
      ))}
    </div>
  );
}

// The fixed names of the business account, our support team and removed members
const useActorName = () => {
  const { t } = useTranslation();
  return (kind: AnalyticsActorKind, name: string) => (kind === "member" ? name : t(`analytics.actors.${kind}`, { defaultValue: name }));
};

// The busiest directions, ranked: the route, how much was posted on it and by whom
export function Lanes({ lanes, showLoads, showTrucks }: { lanes: AnalyticsLane[]; showLoads: boolean; showTrucks: boolean }) {
  const { t } = useTranslation();
  const format = useFormat();
  const actorName = useActorName();
  if (!lanes.length) return <Nothing>{t("analytics.noLanes")}</Nothing>;
  return (
    <ol className="flex flex-col gap-2">
      {lanes.map((lane, index) => (
        <li key={`${lane.from?.id ?? index}-${lane.to?.id ?? "any"}`} className="flex items-center gap-3 rounded-2xl bg-background-secondary p-3">
          <span aria-hidden className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent text-xs font-bold text-accent-foreground tabular-nums">
            {index + 1}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="flex flex-wrap items-center gap-x-1.5 text-sm font-semibold text-foreground">
              {lane.from?.name ?? "—"}
              <ArrowRight size={14} className="text-muted" aria-hidden />
              {lane.to?.name ?? t("analytics.anyDirection")}
            </span>
            {!!lane.byMember?.length && (
              <span className="text-xs text-muted">{lane.byMember.map((member) => `${actorName(member.kind, member.name)} ${member.posted}`).join(" · ")}</span>
            )}
          </div>
          <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
            {showLoads && (
              <TonePill tone="blue" icon={Package}>
                <span className="sr-only">{t("analytics.laneLoads", { count: lane.loadsPosted ?? 0 })}</span>
                <span aria-hidden>{format(lane.loadsPosted ?? 0)}</span>
              </TonePill>
            )}
            {showTrucks && (
              <TonePill tone="violet" icon={Truck}>
                <span className="sr-only">{t("analytics.laneTrucks", { count: lane.trucksPosted ?? 0 })}</span>
                <span aria-hidden>{format(lane.trucksPosted ?? 0)}</span>
              </TonePill>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

const ACTOR_ICONS = { business: Building2, admin: Headphones, removed: UserX } as const;

// One row per person: who they are, what they posted, and the rest of their work in one line
export function TeamRows({ rows, showLoads, showTrucks }: { rows: AnalyticsTeamRow[]; showLoads: boolean; showTrucks: boolean }) {
  const { t } = useTranslation();
  const format = useFormat();
  const actorName = useActorName();
  return (
    <ul className="flex flex-col">
      {rows.map((row, index) => {
        const name = actorName(row.kind, row.name);
        const details = [
          t("analytics.teamDeleted", { count: row.deleted ?? 0 }),
          t("analytics.teamEdited", { count: row.edited ?? 0 }),
          t("analytics.teamContacts", { count: row.contacts ?? 0 }),
          t("analytics.teamShares", { count: row.shares ?? 0 }),
        ];
        return (
          <li key={`${row.kind}-${row.id ?? index}`} className="flex flex-col gap-1.5 border-t border-border/60 py-3 first:border-t-0 first:pt-0 last:pb-0">
            <div className="flex items-center gap-3">
              {row.kind === "member" ? <Avatar name={name} size="post" /> : <IconBadge icon={ACTOR_ICONS[row.kind] ?? UserX} tone="indigo" size="lg" />}
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm font-semibold wrap-break-word text-foreground">{name}</span>
                {row.role && <span className="text-xs text-muted">{t(`account.team.roles.${row.role}`)}</span>}
              </div>
              <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
                {showLoads && (
                  <TonePill tone="blue" icon={Package}>
                    <span className="sr-only">{t("analytics.teamLoads", { count: row.loadsPosted ?? 0 })}</span>
                    <span aria-hidden>{format(row.loadsPosted ?? 0)}</span>
                  </TonePill>
                )}
                {showTrucks && (
                  <TonePill tone="violet" icon={Truck}>
                    <span className="sr-only">{t("analytics.teamTrucks", { count: row.trucksPosted ?? 0 })}</span>
                    <span aria-hidden>{format(row.trucksPosted ?? 0)}</span>
                  </TonePill>
                )}
              </div>
            </div>
            <p className="text-xs text-muted tabular-nums">{details.join(" · ")}</p>
          </li>
        );
      })}
    </ul>
  );
}

// "Loads" / "Trucks" over each half of a card that shows both
export function SideHeading({ children }: { children: ReactNode }) {
  return <h3 className="text-xs font-medium text-muted">{children}</h3>;
}
