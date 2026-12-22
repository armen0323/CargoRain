"use client";

import { ArrowRight, Building2, CalendarDays, Hash, Heart, MapPin, Search, User, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Avatar, Button, Card, IconBadge, ICON_TONES, Skeleton, toneFromText, Tooltip, type IconTone } from "@/components/ui";
import { useNow } from "@/helpers/hooks/useNow";
import { cn } from "@/helpers/utils/cn";
import { COMPANY_TYPE_MARKS, formatDocket } from "../consts";

export const favoriteCompanyGrid = "grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-4 xl:grid-cols-3";

function Fact({ icon, tone, label, children }: { icon: LucideIcon; tone: IconTone; label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <IconBadge icon={icon} tone={tone} size="sm" />
      <div className="flex min-w-0 flex-col">
        <dt className="truncate text-xs text-muted">{label}</dt>
        <dd className="truncate text-sm font-medium text-foreground tabular-nums">{children}</dd>
      </div>
    </div>
  );
}

// One saved company: a band in its type's colour with the heart that takes it out, the
// company in its own colour, its place, docket and the day it was saved. The whole card
// opens the profile. `addedBy`: the teammate whose list it is in
export function FavoriteCompanyCard({ company, addedBy, onRemove }: { company: FavoriteCompany; addedBy?: string; onRemove: () => void }) {
  const { t } = useTranslation();
  const now = useNow();
  const { companyName: name, companyType: type } = company;
  const mark = type ? COMPANY_TYPE_MARKS[type] : { icon: Building2, tone: "indigo" as const };
  const place = [company.city, company.country].filter(Boolean).join(", ");
  const savedAt = new Date(company.favoritedAt);
  const isThisYear = now != null && savedAt.getFullYear() === new Date(now).getFullYear();
  // Our own month names, as on the Board: not every browser has Armenian ones
  const month = t("web.datePicker.monthsShort").split(",")[savedAt.getMonth()];
  const savedOn = `${savedAt.getDate()} ${month}${isThisYear ? "" : ` ${savedAt.getFullYear()}`}`;

  return (
    <article className="relative flex min-w-0 flex-col overflow-hidden rounded-3xl border border-border/60 bg-surface shadow-surface transition-colors duration-(--duration-fast) hover:border-accent/40 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-focus">
      <div className={cn("flex h-19 items-start justify-between gap-3 pt-3 pr-3 pl-5", ICON_TONES[mark.tone])}>
        <span className="flex h-7 min-w-0 items-center gap-1.5 text-sm font-semibold">
          <mark.icon size={16} className="shrink-0" aria-hidden />
          {type && <span className="truncate">{t(`auth.companyTypes.${type}.title`)}</span>}
        </span>
        <div className="relative z-10">
          <Tooltip content={t("company.removeFromFavorites")}>
            <Button variant="surface" size="sm" isIconOnly aria-label={`${t("company.removeFromFavorites")}: ${name}`} onClick={onRemove}>
              <Heart size={20} className="fill-danger text-danger" aria-hidden />
            </Button>
          </Tooltip>
        </div>
      </div>
      <div className="-mt-7 flex flex-1 flex-col gap-4 px-5 pb-5">
        {/* The card's ground under the translucent tone, as a ring */}
        <span aria-hidden className="flex w-fit rounded-full bg-surface p-1">
          <Avatar name={name} size="card" tone={toneFromText(name)} />
        </span>
        <div className="-mt-2 flex min-w-0 flex-col gap-1">
          <h3 className="truncate text-lg font-semibold text-foreground">
            <Link
              href={`/company/${encodeURIComponent(company.id)}?${new URLSearchParams({ name })}`}
              title={name}
              className="after:absolute after:inset-0 focus-visible:outline-none"
            >
              {name}
            </Link>
          </h3>
          {place && (
            <p className="flex min-w-0 items-center gap-1.5 text-sm text-muted">
              <MapPin size={16} className="shrink-0" aria-hidden />
              <span className="truncate">{place}</span>
            </p>
          )}
        </div>
        <dl className="mt-auto grid grid-cols-2 gap-2.5 rounded-2xl bg-background p-3">
          <Fact icon={Hash} tone="indigo" label={t("web.favoriteCompanies.docket")}>
            {company.docket != null ? formatDocket(company.docket) : "—"}
          </Fact>
          <Fact icon={CalendarDays} tone="green" label={t("web.favoriteCompanies.savedOn")}>
            <time dateTime={company.favoritedAt}>{savedOn}</time>
          </Fact>
        </dl>
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="flex min-w-0 items-center gap-1.5 text-muted">
            {addedBy && (
              <>
                <User size={16} className="shrink-0" aria-hidden />
                <span className="sr-only">{t("company.addedBy", { name: addedBy })}</span>
                <span aria-hidden className="truncate">
                  {addedBy}
                </span>
              </>
            )}
          </span>
          <span aria-hidden className="flex shrink-0 items-center gap-1.5 font-semibold text-accent-strong">
            {t("web.favoriteCompanies.openProfile")}
            <ArrowRight size={16} />
          </span>
        </div>
      </div>
    </article>
  );
}

// The last cell of the grid: a way to the company search, so a short list never looks empty
export function FindCompanyCard() {
  const { t } = useTranslation();
  return (
    <Link
      href="/search-company"
      className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-border-secondary p-6 text-center transition-colors duration-(--duration-fast) outline-none hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-focus"
    >
      <IconBadge icon={Search} tone="blue" size="lg" />
      <span className="text-base font-semibold text-foreground">{t("web.favoriteCompanies.findAnother")}</span>
      <span className="max-w-60 text-sm text-muted">{t("web.favoriteCompanies.findAnotherDesc")}</span>
    </Link>
  );
}

export function FavoriteCompanyCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-3xl border border-border/60 bg-surface shadow-surface" aria-hidden>
      <div className="h-19 bg-default-soft" />
      <div className="-mt-7 flex flex-col gap-4 px-5 pb-5">
        <span className="flex w-fit rounded-full bg-surface p-1">
          <Skeleton className="size-13 rounded-full" />
        </span>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-4 w-2/5" />
        </div>
        <Skeleton className="h-15 rounded-2xl" />
        <Skeleton className="ml-auto h-4 w-28" />
      </div>
    </div>
  );
}

// Nothing saved yet: what the list is for and the three steps to fill it
export function FavoriteCompaniesEmpty({ action, steps }: { action: React.ReactNode; steps: { icon: LucideIcon; tone: IconTone; title: string; text: string }[] }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-6">
      <Card variant="tint" className="flex flex-col items-center gap-2 px-6 py-11 text-center">
        <span aria-hidden className="mb-2 flex size-18 items-center justify-center rounded-3xl bg-surface text-danger">
          <Heart size={32} className="fill-current" />
        </span>
        <h2 className="text-xl font-semibold text-foreground">{t("company.noFavoritesTitle")}</h2>
        <p className="mb-3 max-w-(--reading-max-width) text-base text-muted">{t("web.noFavoriteCompaniesDesc")}</p>
        {action}
      </Card>
      <ol className="grid gap-4 md:grid-cols-3">
        {steps.map(({ icon, tone, title, text }, i) => (
          <li key={title}>
            <Card padding="lg" className="flex h-full flex-col gap-3 border border-border/60">
              <IconBadge icon={icon} tone={tone} size="lg" />
              <h3 className="text-base font-semibold text-foreground">
                {i + 1}. {title}
              </h3>
              <p className="text-sm text-muted">{text}</p>
            </Card>
          </li>
        ))}
      </ol>
    </div>
  );
}
