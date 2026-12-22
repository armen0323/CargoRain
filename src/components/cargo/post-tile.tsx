"use client";

import { ArrowRight, Box, CalendarDays, Compass, Flag, MapPin, ScanBox, Truck as TruckIcon, Weight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { ButtonLink } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { IconBadge, TonePill, type IconTone } from "@/components/ui/icon-badge";
import { Card, Surface } from "@/components/ui/surface";
import { Tooltip } from "@/components/ui/tooltip";
import { useNow } from "@/helpers/hooks/useNow";
import { formatNumber, formatPlaceName, formatPrice, getCargoAgeDate, getCargoLocations, getTruckTypeLabel, parsePrice } from "@/helpers/utils/cargo-format";
import { cn } from "@/helpers/utils/cn";
import { daysFrom } from "@/helpers/utils/days";
import { PostedAge } from "./cargo-facts";
import { TruckDrawing } from "./truck-drawing";

// One post of a company on its profile: the day, the price, the route down the left and a drawing of
// the truck. In a wide tile on a tall desktop the facts become small blocks

type PostKind = "load" | "truck";

interface PostTileProps {
  kind: PostKind;
  href: string;
  date: string;
  from: string;
  // None: the truck takes any direction
  to?: string;
  // A truck's further destinations, behind "+N"
  moreStops?: string[];
  distanceKm?: number | null;
  truckType: string;
  weight: number;
  volume: number;
  price?: number;
  ageIso: string;
  // Few posts share the whole column: from xl the drawing goes under the route, at full width
  isStacked?: boolean;
}

// "Free today" / "Loads on 24 Dec"; green for the two nearest days
function DayPill({ kind, date }: { kind: PostKind; date: string }) {
  const { t, i18n } = useTranslation();
  const now = useNow();
  const days = now != null ? daysFrom(now, date) : null;
  const d = new Date(date);
  // Our own month names: not every browser has Armenian ones
  const month = t("web.datePicker.monthsShort").split(",")[d.getMonth()];
  // Inside a sentence only English keeps the capital
  const day = `${d.getDate()}\u00a0${i18n.language === "en" ? month : month.toLowerCase()}`;
  const isLoad = kind === "load";
  const isNear = days === 0 || days === 1;
  let label = t(isLoad ? "web.companyPage.loadsOn" : "web.companyPage.freeFrom", { day });
  if (days === 0) label = t(isLoad ? "web.loadPage.loadsToday" : "web.truckPage.freeToday");
  if (days === 1) label = t(isLoad ? "web.loadPage.loadsTomorrow" : "web.truckPage.freeTomorrow");
  return (
    <TonePill tone={isNear ? "green" : "blue"} icon={CalendarDays} className="@max-[22rem]:[&>svg]:hidden">
      {label}
    </TonePill>
  );
}

function RouteMark({ icon: Icon, className }: { icon: LucideIcon; className: string }) {
  return (
    <span aria-hidden className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", className)}>
      <Icon size={16} />
    </span>
  );
}

function MiniFact({ icon, tone, label, value }: { icon: LucideIcon; tone: IconTone; label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-2xl bg-background px-2 py-2.5">
      <IconBadge icon={icon} tone={tone} className="size-8" />
      <div className="flex min-w-0 flex-col">
        <dt className="truncate text-xs text-muted">{label}</dt>
        <dd className="truncate text-sm font-semibold text-foreground tabular-nums" title={value}>
          {value}
        </dd>
      </div>
    </div>
  );
}

export function PostTile({ kind, href, date, from, to, moreStops = [], distanceKm, truckType, weight, volume, price, ageIso, isStacked }: PostTileProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const weightLabel = `${formatNumber(weight, locale)} ${t("common.kg")}`;
  const volumeLabel = `${formatNumber(volume, locale)} ${t("common.meter")}³`;
  const typeLabel = truckType === "Refrigerated" ? t("web.loadPage.reeferShort") : getTruckTypeLabel(truckType, t);
  // A long name in a narrow tile is smaller, rather than cut
  const name = (text: string) => cn("truncate font-bold text-foreground tall:@min-[29.5rem]:text-xl", text.length > 11 ? "text-sm @min-[22rem]:text-base" : "text-base");
  return (
    <Card padding="none" className="@container relative flex min-w-0 flex-col border border-border/60 transition-shadow duration-(--duration-fast) hover:shadow-card-hover">
      <article className="flex flex-1 flex-col justify-between gap-3.5 px-4 py-3.5 md:gap-2.5 md:py-3 tall:gap-3.5 tall:@min-[29.5rem]:px-5 tall:@min-[29.5rem]:py-4.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <DayPill kind={kind} date={date} />
          <PostedAge iso={ageIso} className="hidden tall:@min-[29.5rem]:inline" />
          <span
            className={cn(
              "ml-auto font-bold whitespace-nowrap tabular-nums",
              price != null ? "text-lg tall:@min-[29.5rem]:text-xl" : "text-xs @min-[22rem]:text-sm tall:@min-[29.5rem]:text-base",
            )}
          >
            {price != null ? formatPrice(price, locale) : t("load.negotiable")}
          </span>
        </div>

        <div className={cn("flex items-center justify-between gap-3", isStacked && "xl:flex-1 xl:flex-col xl:items-stretch xl:justify-evenly")}>
          {/* The drawing gives way first, then the names are cut */}
          <div className={cn("flex max-w-[calc(100%-5.75rem)] @max-[22rem]:max-w-[calc(100%-4.75rem)] shrink-0 flex-col", isStacked && "xl:max-w-full")}>
            <div className="flex items-center gap-3">
              <RouteMark icon={MapPin} className="bg-accent text-accent-foreground" />
              <Link
                href={href}
                title={from}
                className={cn(
                  name(from),
                  "outline-none after:absolute after:inset-0 after:rounded-3xl after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-focus",
                )}
              >
                {from}
              </Link>
            </div>
            {/* Under the middle of the 32px mark */}
            <div className="ml-3.75 flex h-5 items-center border-l-2 border-dashed border-accent pl-6.75 text-xs text-muted tabular-nums tall:@min-[29.5rem]:h-7 tall:@min-[29.5rem]:text-sm">
              {distanceKm != null && `${formatNumber(Math.round(distanceKm), locale)} ${t("common.km")}`}
            </div>
            <div className="flex items-center gap-3">
              <RouteMark icon={to ? Flag : Compass} className="bg-foreground text-background" />
              <span title={to} className={to ? name(to) : "text-sm font-bold text-foreground tall:@min-[29.5rem]:text-lg"}>
                {to ?? t("truck.anyDirection")}
              </span>
              {moreStops.length > 0 && (
                <Tooltip className="relative z-10 shrink-0" content={moreStops.join(" · ")}>
                  <Chip size="sm" variant="soft" tabIndex={0}>
                    +{moreStops.length}
                  </Chip>
                </Tooltip>
              )}
            </div>
          </div>
          <div className={cn("w-37.5 min-w-16", isStacked ? "xl:w-full xl:max-w-100 xl:self-center" : "tall:@min-[29.5rem]:w-52.5")}>
            <TruckDrawing type={truckType} />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-border/60 pt-2.5 text-sm md:pt-2 text-muted tabular-nums tall:@min-[29.5rem]:hidden">
          <span>{[weightLabel, volumeLabel, typeLabel].join(" · ")}</span>
          <PostedAge iso={ageIso} />
        </div>
        {/* The truck type is the longest of the three words, the volume the shortest */}
        <dl className="hidden grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.1fr)] gap-2 tall:@min-[29.5rem]:grid">
          <MiniFact icon={Weight} tone="amber" label={t("load.weight")} value={weightLabel} />
          <MiniFact icon={ScanBox} tone="violet" label={t("load.volume")} value={volumeLabel} />
          <MiniFact icon={TruckIcon} tone="teal" label={t("web.loadPage.truck")} value={typeLabel} />
        </dl>
      </article>
    </Card>
  );
}

export function LoadTile({ cargo, isStacked }: { cargo: Cargo; isStacked?: boolean }) {
  const { pickUp, delivery } = getCargoLocations(cargo);
  return (
    <PostTile
      kind="load"
      href={`/freight/${cargo.id}`}
      date={cargo.pickUpDate}
      from={formatPlaceName(pickUp)}
      to={formatPlaceName(delivery)}
      distanceKm={cargo.distance}
      truckType={cargo.truckType}
      weight={cargo.weight}
      volume={cargo.volume}
      price={parsePrice(cargo.price)}
      ageIso={getCargoAgeDate(cargo)}
      isStacked={isStacked}
    />
  );
}

export function TruckTile({ truck, isStacked }: { truck: Truck; isStacked?: boolean }) {
  const [first, ...rest] = truck.destinations;
  return (
    <PostTile
      kind="truck"
      href={`/truck/${truck.id}`}
      date={truck.departureDate}
      from={formatPlaceName(truck.from)}
      to={first && formatPlaceName(first)}
      moreStops={rest.map((place) => formatPlaceName(place))}
      // Of several destinations' roads none is "the" distance
      distanceKm={rest.length ? undefined : first?.distance}
      truckType={truck.truckType}
      weight={truck.weight}
      volume={truck.volume}
      price={parsePrice(truck.price)}
      ageIso={truck.editedAt ?? truck.createdAt}
      isStacked={isStacked}
    />
  );
}

// The dashed tile that closes a grid of PostTiles: the rest of them, or the board. A row on phones
export function MoreTile({ kind, href, title, action, className }: { kind: PostKind; href: string; title: string; action: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "flex min-w-0 items-center gap-3 rounded-3xl border-2 border-dashed border-border-secondary p-4 text-left transition-colors duration-(--duration-fast) outline-none hover:border-accent hover:bg-accent-soft focus-visible:ring-2 focus-visible:ring-focus md:flex-col md:justify-center md:text-center",
        className,
      )}
    >
      <IconBadge icon={kind === "load" ? Box : TruckIcon} tone="blue" size="lg" />
      <span className="flex min-w-0 flex-1 flex-col md:flex-none md:items-center md:gap-2">
        <span className="text-base font-bold text-foreground">{title}</span>
        <span className="flex items-center gap-1.5 text-sm font-semibold text-accent-strong">
          {action}
          <ArrowRight size={16} className="max-md:hidden" aria-hidden />
        </span>
      </span>
      <ArrowRight size={18} className="shrink-0 text-accent-strong md:hidden" aria-hidden />
    </Link>
  );
}

// Ends a company's whole list in a 3-column grid (2 from md) without a hole: fills what the last row has
// left, or takes a row of its own, and leads to the board. `count`: the posts before it
export function BoardTile({ kind, href, title, description, action, count }: { kind: PostKind; href: string; title: string; description: string; action: string; count: number }) {
  const left = count % 3;
  const isPair = count % 2 === 0;
  return (
    <Surface
      variant="tint"
      padding="none"
      className={cn(
        "flex min-w-0 items-center gap-6 p-5 xl:px-8",
        isPair && "md:col-span-2",
        left === 0 ? "xl:col-span-3 xl:px-6 xl:py-4" : left === 1 ? "xl:col-span-2" : "xl:col-span-1",
      )}
    >
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-3.5",
          isPair ? "md:flex-row md:items-center md:justify-between md:gap-6" : "md:items-start",
          left === 0 ? "xl:flex-row xl:items-center xl:justify-between xl:gap-6" : "xl:flex-col xl:items-start xl:justify-start xl:gap-4",
        )}
      >
        <div className="flex min-w-0 flex-col gap-1.5">
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          <p className="text-sm text-muted">{description}</p>
        </div>
        <ButtonLink href={href} variant="surface" className="shrink-0">
          {action} <ArrowRight size={18} className="text-accent-strong" aria-hidden />
        </ButtonLink>
      </div>
      {left === 1 && (
        <div className="hidden w-55 shrink-0 xl:block tall:w-75">
          <TruckDrawing type={kind === "load" ? "Refrigerated" : "Van"} />
        </div>
      )}
    </Surface>
  );
}
