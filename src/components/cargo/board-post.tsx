"use client";

import { BadgeCheck, Heart, Truck as TruckIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { IconBadge, toneFromText } from "@/components/ui/icon-badge";
import { Tooltip } from "@/components/ui/tooltip";
import { TRUCK_TYPE_TONES } from "@/consts";
import { useNow } from "@/helpers/hooks/useNow";
import { isAccountApproved } from "@/helpers/utils/account-status";
import {
  formatAge,
  formatNumber,
  formatPlaceName,
  getCargoAgeDate,
  getCargoLocations,
  getCompanyHref,
  getTruckTypeLabel,
  parsePrice,
  type CompanyBackList,
} from "@/helpers/utils/cargo-format";
import { cn } from "@/helpers/utils/cn";
import { useAuthStore } from "@/store/auth.store";
import { Price } from "./cargo-facts";
import { CompanyLockedNotice } from "./company-locked-notice";
import Link from "@/i18next/navigation";
import { useLocale } from "@/i18next/locale-context";
import { FEATURES } from "@/consts/features";

// --- Board posts (loads and free trucks) ---
// One shape for both boards: a calendar tile for the day, the route as one line
// (from ●- - km - -● to), the truck type in its colour, the company and the price
// with its $/km. A row per post from 88rem on, a card below.

export interface BoardPlace {
  name: string;
  country?: string;
}

export interface BoardPost {
  id: string;
  href: string;
  date: string; // ISO: pick-up day / the day a truck is free
  dateLabel: string; // for screen readers: "Pick-up", "Available from"
  from: BoardPlace;
  // null: a truck that goes anywhere (`toLabel` says so)
  to: BoardPlace | null;
  toLabel?: string;
  // A truck's further destinations, behind "+N"
  moreStops?: string[];
  distanceKm?: number | null;
  truckType: string;
  volume: number;
  weight: number;
  company?: { name: string; href?: string; isPlatform?: boolean };
  // Unapproved accounts don't get the company: they see why instead
  isCompanyLocked?: boolean;
  ageIso: string;
  price?: number;
}

// From our own names first: browsers have no Armenian ones. Elsewhere in the world, the browser's
const countryName = (code: string | null | undefined, locale: string, t: TFunction) => {
  if (!code) return undefined;
  const region = code.toUpperCase();
  const browserName = () => {
    try {
      return new Intl.DisplayNames([locale], { type: "region" }).of(region) ?? region;
    } catch {
      return region;
    }
  };
  const key = `web.countries.${region}`;
  const name = t(key, { defaultValue: "" });
  return name && name !== key ? name : browserName();
};

// "Gyumri" over "Armenia"; a place the server hasn't localized yet keeps its address
export const toBoardPlace = (
  place: { address?: string | null; settlement?: string | null; country?: string | null; countryCode?: string | null } | undefined,
  locale: string,
  t: TFunction,
): BoardPlace => {
  if (!place) return { name: "—" };
  if (!place.settlement) return { name: formatPlaceName(place) };
  return { name: place.settlement, country: place.country || countryName(place.countryCode, locale, t) };
};

// A load from GET /cargo/board as a board post. `from`: the list it is in, where Back from its company returns
export function useLoadPost(cargo: Cargo, from?: CompanyBackList): BoardPost {
  const { t } = useTranslation();
  const locale = useLocale();
  const isApproved = useAuthStore((s) => isAccountApproved(s.user));
  const { pickUp, delivery } = getCargoLocations(cargo);
  return {
    id: cargo.id,
    href: `/freight/${cargo.id}`,
    date: cargo.pickUpDate,
    dateLabel: t("load.pickUp"),
    from: toBoardPlace(pickUp, locale, t),
    to: toBoardPlace(delivery, locale, t),
    distanceKm: cargo.distance,
    truckType: cargo.truckType,
    volume: cargo.volume,
    weight: cargo.weight,
    company: cargo.company
      ? { name: cargo.company.companyName || t("load.viewCompany"), href: getCompanyHref(cargo.company, cargo.id, from), isPlatform: !!cargo.isPlatformLoad }
      : undefined,
    isCompanyLocked: !cargo.company && !isApproved,
    ageIso: getCargoAgeDate(cargo),
    price: parsePrice(cargo.price),
  };
}

// A free truck from GET /truck/board as a board post
export function useTruckPost(truck: Truck, from?: CompanyBackList): BoardPost {
  const { t } = useTranslation();
  const locale = useLocale();
  const isApproved = useAuthStore((s) => isAccountApproved(s.user));
  const [first, ...rest] = truck.destinations;
  return {
    id: truck.id,
    href: `/truck/${truck.id}`,
    date: truck.departureDate,
    dateLabel: t("truck.availableFrom"),
    from: toBoardPlace(truck.from, locale, t),
    to: first ? toBoardPlace(first, locale, t) : null,
    toLabel: t("truck.anyDirection"),
    moreStops: rest.map((d) => formatPlaceName(d)),
    distanceKm: truck.destinations.length === 1 ? first.distance : undefined,
    truckType: truck.truckType,
    volume: truck.volume,
    weight: truck.weight,
    company: truck.company
      ? { name: truck.company.companyName, href: truck.company.id ? `/company/${encodeURIComponent(truck.company.id)}${from ? `?from=${from}` : ""}` : undefined }
      : undefined,
    isCompanyLocked: !truck.company && !isApproved,
    ageIso: getCargoAgeDate(truck),
    price: parsePrice(truck.price),
  };
}

const startOfDay = (ms: number) => {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

// "Today" / "Tomorrow" for the next two days, else the short weekday. The names come from
// our own translations: browsers have no Armenian month and weekday names
function useDayCaption(iso: string) {
  const { t } = useTranslation();
  const now = useNow();
  const date = new Date(iso);
  const days = now == null ? null : Math.round((startOfDay(date.getTime()) - startOfDay(now)) / 86_400_000);
  if (days === 0) return { caption: t("web.boardPage.today"), isSoon: true };
  if (days === 1) return { caption: t("web.boardPage.tomorrow"), isSoon: true };
  return { caption: t("web.datePicker.weekdays").split(",")[date.getDay()], isSoon: false };
}

// The day as a calendar leaf: month over day
export function DateTile({ date, label, size = "md" }: { date: string; label: string; size?: "sm" | "md" }) {
  const { t } = useTranslation();
  const d = new Date(date);
  return (
    <div className={cn("shrink-0 overflow-hidden rounded-xl border border-border text-center", size === "md" ? "w-13" : "w-11.5")}>
      <span className="sr-only">
        {label}: {d.getDate()} {t("web.datePicker.monthsOf").split(",")[d.getMonth()]}
      </span>
      <div aria-hidden className="bg-default py-0.5 text-[11px] font-semibold text-default-foreground uppercase">
        {t("web.datePicker.monthsShort").split(",")[d.getMonth()]}
      </div>
      <div aria-hidden className={cn("bg-surface font-bold text-foreground tabular-nums", size === "md" ? "py-0.5 text-xl" : "py-0.5 text-lg")}>
        {d.getDate()}
      </div>
    </div>
  );
}

// Beside the leaf: green for today and tomorrow, so the near days stand out
export function DayCaption({ date, isSoonOnly, className }: { date: string; isSoonOnly?: boolean; className?: string }) {
  const { caption, isSoon } = useDayCaption(date);
  if (isSoonOnly && !isSoon) return null;
  return <span className={cn("text-xs font-medium whitespace-nowrap", isSoon ? "text-success-soft-foreground" : "text-muted", className)}>{caption}</span>;
}

// How long ago the post went up: "2d", read out as "2d ago". First in a row, beside the date in a card
function PostAge({ iso, className }: { iso: string; className?: string }) {
  const { t } = useTranslation();
  const now = useNow();
  const age = now != null ? formatAge(iso, t, now) : null;
  return (
    <div className={cn("shrink-0 text-xs whitespace-nowrap text-muted tabular-nums", className)}>
      <span aria-hidden>{age}</span>
      {age && <span className="sr-only">{t("web.boardPage.posted", { age })}</span>}
    </div>
  );
}

// A long name goes on to a second line ("Saint Petersburg") rather than being cut
function PlaceName({ place, href, align = "start", size }: { place: BoardPlace | null; href?: string; align?: "start" | "end"; size: "sm" | "md" }) {
  const name = <span className={cn("line-clamp-2 leading-snug font-semibold text-foreground", size === "md" ? "text-base" : "text-sm max-[23.4rem]:text-xs")}>{place?.name}</span>;
  return (
    <div className={cn("min-w-min shrink", align === "end" && "text-right")}>
      {href ? (
        <Link
          href={href}
          className="block outline-none after:absolute after:inset-0 after:rounded-3xl after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-focus"
        >
          {name}
        </Link>
      ) : (
        name
      )}
      {place?.country && <span className="line-clamp-1 text-xs text-muted">{place.country}</span>}
    </div>
  );
}

// from ●- - 1,387 km - -● to, on one line. The from name is the post's stretched link
export function RouteLine({ post, size = "md" }: { post: BoardPost; size?: "sm" | "md" }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const distance = post.distanceKm != null ? `${formatNumber(Math.round(post.distanceKm), locale)} ${t("common.km")}` : null;
  const dash = <span className="h-0 min-w-2 flex-1 border-t-2 border-dashed border-border-secondary" />;
  const isSmall = size === "sm";
  return (
    <div className={cn("flex min-w-0 items-center", isSmall ? "gap-2.5 max-[23.4rem]:gap-1.5" : "gap-2 2xl:gap-3")}>
      <PlaceName place={post.from} href={post.href} size={size} />
      {/* Cards: the distance stands over the line, which leaves the room to the names */}
      <div className="flex min-w-fit flex-1 flex-col items-center gap-1 max-[21rem]:min-w-9" aria-hidden>
        {isSmall && distance && <span className="text-center text-xs font-medium whitespace-nowrap text-muted tabular-nums max-[21rem]:whitespace-normal">{distance}</span>}
        <div className="flex w-full items-center gap-1">
          <span className="size-2 shrink-0 rounded-full border-2 border-accent" />
          {dash}
          {!isSmall && distance && (
            <>
              <Chip size="sm" color="default" variant="soft" className="tabular-nums">
                {distance}
              </Chip>
              {dash}
            </>
          )}
          <span className="size-2 shrink-0 rounded-full bg-success" />
        </div>
      </div>
      <span className="sr-only">
        {"→ "}
        {distance}
      </span>
      {post.to ? (
        <div className="flex min-w-min shrink items-center gap-1.5">
          <PlaceName place={post.to} align="end" size={size} />
          {!!post.moreStops?.length && (
            <Tooltip className="relative z-10 shrink-0" content={post.moreStops.join(" · ")}>
              <Chip size="sm" variant="soft" color="accent" tabIndex={0}>
                +{post.moreStops.length}
              </Chip>
            </Tooltip>
          )}
        </div>
      ) : (
        <span className={cn("shrink-0 text-right font-medium text-muted max-[23.4rem]:shrink", size === "md" ? "text-sm" : "text-xs")}>{post.toLabel}</span>
      )}
    </div>
  );
}

// "14 m³ · 4 t", tonnes from a tonne up
export function useCapacityLabel(volume: number, weight: number) {
  const { t } = useTranslation();
  const locale = useLocale();
  const mass = weight >= 1000 ? `${formatNumber(Math.round(weight / 100) / 10, locale)} ${t("web.boardPage.tons")}` : `${formatNumber(weight, locale)} ${t("common.kg")}`;
  return `${formatNumber(volume, locale)} ${t("common.meter")}³ · ${mass}`;
}

// A post that left the board loses its colour; the link under the icon stays clickable
const INACTIVE_ICON = "pointer-events-none opacity-60 grayscale";

// The truck type in its colour, with the volume and weight under it
export function TruckTypeTile({ post, isInactive }: { post: BoardPost; isInactive?: boolean }) {
  const { t } = useTranslation();
  const capacity = useCapacityLabel(post.volume, post.weight);
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <IconBadge icon={TruckIcon} tone={TRUCK_TYPE_TONES[post.truckType] ?? "blue"} size="lg" className={isInactive ? INACTIVE_ICON : undefined} />
      <div className="min-w-0">
        <div className="truncate text-sm font-semibold text-foreground">{getTruckTypeLabel(post.truckType, t)}</div>
        <div className="truncate text-xs text-muted tabular-nums">{capacity}</div>
      </div>
    </div>
  );
}

// The posting company: avatar in its colour, name (its own link), a mark on the
// platform's own loads, and `note`
function BoardCompany({ post, size, note }: { post: BoardPost; size: "sm" | "md"; note?: string }) {
  const { t } = useTranslation();
  if (post.isCompanyLocked) return <CompanyLockedNotice />;
  if (!post.company) return <span />;
  const { name, href, isPlatform } = post.company;
  const nameNode = href ? (
    <Link href={href} className="relative z-10 -my-0.5 truncate py-0.5 hover:text-accent-strong hover:underline">
      {name}
    </Link>
  ) : (
    <span className="truncate">{name}</span>
  );
  const badge = isPlatform && (
    <Tooltip content={t("web.boardPage.platformLoad")} className="relative z-10 flex shrink-0">
      <BadgeCheck size={16} className="text-accent" aria-label={t("web.boardPage.platformLoad")} />
    </Tooltip>
  );
  if (size === "sm" && !note) {
    return (
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <Avatar name={name} size="xs" tone={toneFromText(name)} />
        <div className="flex min-w-0 items-center gap-1 text-sm font-semibold text-foreground">
          {nameNode}
          {badge}
        </div>
      </div>
    );
  }
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <Avatar name={name} size="xs" tone={toneFromText(name)} />
      <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-1 text-sm font-semibold text-foreground">
          {nameNode}
          {badge}
        </div>
        {note && <div className="truncate text-xs text-muted">{note}</div>}
      </div>
    </div>
  );
}

// $/km under the price: green from a dollar a km
function PricePerKm({ price, distanceKm, size }: { price?: number; distanceKm?: number | null; size: "sm" | "md" }) {
  const { t } = useTranslation();
  const locale = useLocale();
  if (!FEATURES.pricePerKm || price == null || !distanceKm) return null;
  const perKm = price / distanceKm;
  const value = `$${new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(perKm)}`;
  return (
    <Chip size="sm" variant="soft" color={perKm >= GOOD_PRICE_PER_KM ? "success" : "default"} className={cn("tabular-nums", size === "sm" && "px-1.5")}>
      {t("web.boardPage.perKm", { price: value })}
    </Chip>
  );
}

// From this many dollars a km the $/km chip turns green
const GOOD_PRICE_PER_KM = 1;

function BoardPrice({ post, size, inactiveStatus }: { post: BoardPost; size: "sm" | "md"; inactiveStatus?: ReactNode }) {
  return (
    <div className="flex shrink-0 flex-col items-end gap-1">
      {post.price == null ? <Price price={null} className="text-sm max-[23.4rem]:text-xs" /> : <Price price={post.price} className={size === "md" ? "text-xl" : "text-lg"} />}
      {inactiveStatus ?? <PricePerKm price={post.price} distanceKm={post.distanceKm} size={size} />}
    </div>
  );
}

export const boardPostShell =
  "relative rounded-3xl border border-border/60 bg-surface shadow-surface transition-[box-shadow,border-color] duration-(--duration-normal) ease-out hover:border-accent/40 hover:shadow-card-hover focus-within:border-accent/60";

// The row and its skeleton share one column template; an own post has two actions at the end
const ROW = "grid items-center gap-4 px-4 py-3 2xl:gap-5";
const ROW_COLUMNS = `${ROW} grid-cols-[9.25rem_minmax(0,2.2fr)_minmax(0,1.08fr)_minmax(0,1fr)_8rem_2.5rem]`;
// Nothing at the end of the row (the Board without hearts, matching posts)
const BARE_ROW_COLUMNS = `${ROW} grid-cols-[9.25rem_minmax(0,2.2fr)_minmax(0,1.08fr)_minmax(0,1fr)_8rem]`;
const OWN_ROW_COLUMNS = `${ROW} grid-cols-[9.25rem_minmax(0,2.4fr)_minmax(0,1.1fr)_9.75rem_7.5rem_4.25rem]`;

interface BoardPostProps {
  post: BoardPost;
  // The heart, or an own post's actions
  trailing?: ReactNode;
  // The company's own post (My Shipments): its status chip stands where the company would
  status?: ReactNode;
  // Under the company ("Saved yesterday", Favorites)
  note?: string;
  // A saved post that is no longer on the board: its status chip under the price, and
  // the whole post in muted ink without a surface
  inactiveStatus?: ReactNode;
  // Under the post: what an own post leads to (its offers, the trucks that fit it)
  footer?: ReactNode;
}

const INACTIVE_SHELL = "border-dashed border-border-secondary bg-transparent shadow-none! [&_.text-foreground]:text-muted";

// A post as a Board row (from 88rem, see boardList)
export function BoardPostRow({ post, trailing, status, note, inactiveStatus, footer }: BoardPostProps) {
  return (
    <article className={cn(boardPostShell, status ? OWN_ROW_COLUMNS : trailing ? ROW_COLUMNS : BARE_ROW_COLUMNS, inactiveStatus && INACTIVE_SHELL)}>
      <div className="flex items-center gap-1.5">
        <PostAge iso={post.ageIso} className="w-8" />
        <DateTile date={post.date} label={post.dateLabel} />
        <DayCaption date={post.date} isSoonOnly className={inactiveStatus ? "text-muted" : undefined} />
      </div>
      <RouteLine post={post} />
      <TruckTypeTile post={post} isInactive={!!inactiveStatus} />
      {status ? <div className="flex min-w-0">{status}</div> : <BoardCompany post={post} size="md" note={note} />}
      <BoardPrice post={post} size="md" inactiveStatus={inactiveStatus} />
      {(status || trailing) && <div className="relative z-10 flex justify-end">{trailing}</div>}
      {footer && <div className="relative z-10 col-span-full -mt-1 w-fit">{footer}</div>}
    </article>
  );
}

// The same post as a card (laptops, tablets and phones)
export function BoardPostCard({ post, trailing, status, note, inactiveStatus, footer }: BoardPostProps) {
  const { t } = useTranslation();
  const capacity = useCapacityLabel(post.volume, post.weight);
  return (
    <article className={cn(boardPostShell, "flex flex-col gap-3.5 p-4", inactiveStatus && INACTIVE_SHELL)}>
      <div className="flex items-center gap-3 max-[23.4rem]:gap-2">
        <DateTile date={post.date} label={post.dateLabel} size="sm" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex min-h-5 items-center gap-2">
            <PostAge iso={post.ageIso} className="text-sm" />
            <DayCaption date={post.date} isSoonOnly className={cn("text-sm font-semibold", inactiveStatus && "text-muted")} />
          </div>
          {/* Narrow cards: the volume and weight wrap under the type */}
          <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm text-muted max-[23.4rem]:text-xs">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <IconBadge icon={TruckIcon} tone={TRUCK_TYPE_TONES[post.truckType] ?? "blue"} size="xs" className={cn("max-[23.4rem]:hidden", inactiveStatus && INACTIVE_ICON)} />
              <span className="truncate">{getTruckTypeLabel(post.truckType, t)}</span>
            </span>
            <span className="whitespace-nowrap tabular-nums">{capacity}</span>
          </div>
        </div>
        <BoardPrice post={post} size="sm" inactiveStatus={inactiveStatus} />
      </div>
      <div className={cn("rounded-2xl p-3 max-[23.4rem]:px-2", !inactiveStatus && "bg-background-secondary")}>
        <RouteLine post={post} size="sm" />
      </div>
      <div className="flex min-h-9 items-center gap-2">
        {status ?? <BoardCompany post={post} size="sm" note={note} />}
        {trailing && <div className="relative z-10 ml-auto flex shrink-0">{trailing}</div>}
      </div>
      {footer && <div className="relative z-10 border-t border-border/60 pt-3">{footer}</div>}
    </article>
  );
}

// The heart on a board post. `isFavorite` is local: board items don't say it
export function FavoriteToggle({
  isFavorite,
  isPending,
  isMuted,
  onToggle,
  addLabel,
  removeLabel,
}: {
  isFavorite: boolean;
  isPending?: boolean;
  // A filled grey heart: a saved post that is no longer active
  isMuted?: boolean;
  onToggle: () => void;
  addLabel: string;
  removeLabel: string;
}) {
  const label = isFavorite ? removeLabel : addLabel;
  return (
    <Tooltip content={label}>
      <Button variant={isFavorite && !isMuted ? "danger-soft" : "ghost"} size="sm" isIconOnly aria-label={label} aria-pressed={isFavorite} disabled={isPending} onClick={onToggle}>
        <Heart size={18} className={cn(isFavorite && "fill-current", (!isFavorite || isMuted) && "text-muted")} aria-hidden />
      </Button>
    </Tooltip>
  );
}

const bar = "animate-pulse rounded-md bg-muted/20";

export function BoardPostRowSkeleton() {
  return (
    <div className={cn(boardPostShell, FEATURES.boardFavorites ? ROW_COLUMNS : BARE_ROW_COLUMNS, "hover:border-border/60 hover:shadow-surface")} aria-hidden>
      <div className="flex items-center gap-1.5">
        <div className="w-8">
          <div className={cn(bar, "h-3 w-6")} />
        </div>
        <div className={cn(bar, "h-13 w-13 rounded-xl")} />
      </div>
      <div className="flex items-center gap-3">
        <div className={cn(bar, "h-5 w-24")} />
        <div className={cn(bar, "h-0.5 flex-1")} />
        <div className={cn(bar, "h-5 w-24")} />
      </div>
      <div className="flex items-center gap-2.5">
        <div className={cn(bar, "size-11 rounded-2xl")} />
        <div className={cn(bar, "h-4 w-20")} />
      </div>
      <div className="flex items-center gap-2.5">
        <div className={cn(bar, "size-8 rounded-full")} />
        <div className={cn(bar, "h-4 w-24")} />
      </div>
      <div className={cn(bar, "ml-auto h-6 w-16")} />
      {FEATURES.boardFavorites && <span />}
    </div>
  );
}

export function BoardPostCardSkeleton() {
  return (
    <div className={cn(boardPostShell, "flex flex-col gap-3.5 p-4 hover:border-border/60 hover:shadow-surface")} aria-hidden>
      <div className="flex items-center gap-3">
        <div className={cn(bar, "h-13 w-11.5 rounded-xl")} />
        <div className="flex flex-1 flex-col gap-2">
          <div className={cn(bar, "h-4 w-16")} />
          <div className={cn(bar, "h-4 w-32")} />
        </div>
        <div className={cn(bar, "h-6 w-14")} />
      </div>
      <div className={cn(bar, "h-14 rounded-2xl")} />
      <div className={cn(bar, "h-5 w-40")} />
    </div>
  );
}
