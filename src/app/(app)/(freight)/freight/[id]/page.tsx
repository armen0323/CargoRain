"use client";

import { ArrowRight, CalendarDays, ChevronRight, Clock, Heart, Pencil, Phone, Route, Star, Truck, User, Weight } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { CompanyLockedNotice, PostedAge, RouteMap } from "@/components/cargo";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { ButtonLink, Button, Card, CardTitle, ErrorState, NotFoundState, Separator, Skeleton, Tooltip } from "@/components/ui";
import { loadTypes } from "@/consts";
import { CargoContacts } from "@/features/freight/components/cargo-contacts";
import { useCargoDetails, useToggleFavorite } from "@/features/freight/hooks/useCargoDetails";
import { isAccountApproved } from "@/helpers/utils/account-status";
import { getApiErrorMessage, isNotFoundError } from "@/helpers/utils/api-error";
import {
  formatDuration,
  formatNumber,
  formatPlaceName,
  formatPrice,
  formatRouteDistance,
  formatShortDate,
  getCargoAgeDate,
  getCompanyHref,
  getTruckTypeLabel,
  parsePrice,
} from "@/helpers/utils/cargo-format";
import { getPhoneUrl } from "@/helpers/utils/contact-links";
import { trackContactTap } from "@/services/contact-tap.service";
import { useAuthStore } from "@/store/auth.store";

function Fact({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-default text-muted">{icon}</span>
      <div className="flex min-w-0 flex-col">
        <span className="text-xs font-medium text-muted">{label}</span>
        <span className="truncate text-base font-medium text-foreground tabular-nums">{value}</span>
      </div>
    </div>
  );
}

function Spec({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd className="text-base font-semibold wrap-break-word text-foreground tabular-nums">{value}</dd>
    </div>
  );
}

function FavoriteButton({ cargo }: { cargo: CargoDetails }) {
  const { t } = useTranslation();
  const { mutate, isPending } = useToggleFavorite(cargo.id);
  const label = cargo.isFavorite ? t("load.removeFromFavorites") : t("company.addToFavorites");
  return (
    <Tooltip content={label} side="bottom">
      <Button variant="tertiary" isIconOnly aria-label={label} aria-pressed={cargo.isFavorite} disabled={isPending} onClick={() => mutate(!cargo.isFavorite)}>
        <Heart size={18} aria-hidden className={cargo.isFavorite ? "fill-current text-danger" : undefined} />
      </Button>
    </Tooltip>
  );
}

// Mirrors the loaded page: map, pick-up/delivery card, details card on the
// left; price and facts card in the side column
function DetailsSkeleton() {
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]" aria-busy>
      <div className="flex min-w-0 flex-col gap-6">
        <Skeleton className="aspect-[16/7] rounded-3xl" />
        <Card className="grid grid-cols-1 gap-4 sm:grid-cols-2" aria-hidden>
          {[0, 1].map((i) => (
            <div key={i} className="flex flex-col gap-2">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-6 w-40 max-w-full" />
            </div>
          ))}
        </Card>
        <Card className="flex flex-col gap-4" aria-hidden>
          <Skeleton className="h-6 w-36" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="flex flex-col gap-1.5">
                <Skeleton className="h-3 w-14" />
                <Skeleton className="h-5 w-20" />
              </div>
            ))}
          </div>
        </Card>
      </div>
      <Card className="flex flex-col gap-5" aria-hidden>
        <div className="flex items-start justify-between gap-3">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="mt-1.5 h-4 w-12" />
        </div>
        <div className="grid gap-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="size-10 shrink-0 rounded-2xl" />
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-4 w-28" />
              </div>
            </div>
          ))}
        </div>
        <Skeleton className="h-14 w-full rounded-4xl" />
      </Card>
    </div>
  );
}

// Mobile: app/(freight)/freight/[id].tsx. Desktop: route and load details on
// the left; price, key facts, the poster and their contacts in a side column.
export default function FreightDetailsPage() {
  const { t, i18n } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const { data: cargo, isLoading, error, refetch, isRefetching } = useCargoDetails(id);
  // Favorites need an approved company (the API answers 403 ACCOUNT_NOT_APPROVED before that)
  const isApproved = useAuthStore((s) => isAccountApproved(s.user));
  const back = { href: "/board", label: t("tabs.board") };
  const locale = i18n.language;

  if (isLoading) {
    return (
      <PageContainer>
        <PageHeader title={t("load.loadDetails")} back={back} />
        <DetailsSkeleton />
      </PageContainer>
    );
  }

  if (error || !cargo) {
    const isGone = isNotFoundError(error);
    return (
      <PageContainer>
        <PageHeader title={t("load.loadDetails")} back={back} />
        {isGone ? (
          <NotFoundState
            title={t("load.notAvailableTitle")}
            description={t("load.notAvailableDesc")}
            action={
              <ButtonLink href="/board" variant="primary">
                {t("web.notFoundAction")}
              </ButtonLink>
            }
          />
        ) : (
          <ErrorState description={error ? getApiErrorMessage(error, t) : undefined} onRetry={() => refetch()} isRetrying={isRefetching} />
        )}
      </PageContainer>
    );
  }

  // The API sends the price as a decimal string ("3900.00"), or null
  const price = parsePrice(cargo.price);
  const shipmentLabel = loadTypes.find((o) => o.value === cargo.shipmentType)?.label;
  const contactPhone = cargo.postedBy?.phoneNumber || cargo.company?.phoneNumber || undefined;
  const companyLocation = [cargo.company?.city, cargo.company?.country].filter(Boolean).join(", ");
  const route = cargo.route;
  const from = formatPlaceName(cargo.pickUp);
  const to = formatPlaceName(cargo.delivery);

  return (
    <PageContainer>
      <PageHeader
        title={
          <span className="inline-flex flex-wrap items-center gap-x-3">
            {from} <ArrowRight size={22} className="text-muted" aria-label="→" /> {to}
          </span>
        }
        description={cargo.shipmentNumber != null ? `${t("load.shipmentNumber")} #${cargo.shipmentNumber}` : undefined}
        back={back}
        actions={
          <>
            {!cargo.isMine && isApproved && <FavoriteButton cargo={cargo} />}
            {cargo.isMine && (
              <ButtonLink href={`/freight/edit-freight?id=${cargo.id}`} variant="secondary">
                <Pencil size={16} aria-hidden /> {t("common.edit")}
              </ButtonLink>
            )}
          </>
        }
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <RouteMap from={cargo.pickUp} to={cargo.delivery} fromLabel={from} toLabel={to} geometry={route?.geometry} aria-label={`${from} → ${to}`} className="aspect-[16/7]" />

          <Card className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-xs font-medium text-muted">{t("load.pickUp")}</span>
              <span className="text-lg font-semibold text-foreground">{from}</span>
              {cargo.pickUp?.address && <span className="text-sm text-muted">{cargo.pickUp.address}</span>}
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-xs font-medium text-muted">{t("load.delivery")}</span>
              <span className="text-lg font-semibold text-foreground">{to}</span>
              {cargo.delivery?.address && <span className="text-sm text-muted">{cargo.delivery.address}</span>}
            </div>
          </Card>

          <Card className="flex flex-col gap-4">
            <CardTitle as="h2">{t("load.loadDetails")}</CardTitle>
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Spec label={t("load.freightType")} value={shipmentLabel ? t(shipmentLabel) : cargo.shipmentType} />
              <Spec label={t("load.volume")} value={`${formatNumber(cargo.volume, locale)} ${t("common.meter")}³`} />
              <Spec label={t("load.commodity")} value={cargo.comodity || "—"} />
              <Spec label={t("load.shipmentNumber")} value={cargo.shipmentNumber != null ? `#${cargo.shipmentNumber}` : "—"} />
            </dl>
          </Card>

          {cargo.comment && (
            <Card className="flex flex-col gap-3">
              <CardTitle as="h2">{t("load.comment")}</CardTitle>
              <p className="text-base whitespace-pre-line text-foreground">{cargo.comment}</p>
            </Card>
          )}
        </div>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-6">
          <Card className="flex flex-col gap-5">
            <div className="flex items-start justify-between gap-3">
              <span className={price != null ? "text-2xl font-bold text-foreground tabular-nums" : "text-lg font-semibold text-muted"}>
                {price != null ? formatPrice(price, locale) : t("load.negotiable")}
              </span>
              <span className="inline-flex items-center gap-1.5 pt-1.5">
                <Clock size={14} className="text-muted" aria-hidden />
                <PostedAge iso={getCargoAgeDate(cargo)} />
              </span>
            </div>
            <div className="grid gap-4">
              <Fact icon={<CalendarDays size={18} />} label={t("load.pickUpDate")} value={formatShortDate(cargo.pickUpDate, locale)} />
              <Fact icon={<Truck size={18} />} label={t("load.truckType")} value={getTruckTypeLabel(cargo.truckType, t)} />
              <Fact icon={<Weight size={18} />} label={t("load.weight")} value={`${formatNumber(cargo.weight, locale)} ${t("common.kg")}`} />
              <Fact icon={<Route size={18} />} label={t("load.route")} value={route ? formatRouteDistance(route.distanceM, locale, t) : t("load.distanceUnknown")} />
            </div>
            {route?.durationS != null && <p className="text-sm text-muted">{t("load.driveTime", { duration: formatDuration(route.durationS, t) })}</p>}
            {!cargo.isMine && contactPhone && (
              <ButtonLink href={getPhoneUrl(contactPhone)} size="lg" fullWidth onClick={() => trackContactTap("cargo", cargo.id, "phone")}>
                <Phone size={18} aria-hidden /> {t("load.callContact")}
              </ButtonLink>
            )}
          </Card>

          {/* Who posted it — left out by the API until the viewer's account is approved */}
          {!cargo.isMine &&
            (cargo.company ? (
              <Card className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-muted">{t("load.postedByCompany")}</span>
                  <Link
                    href={getCompanyHref(cargo.company, cargo.id)}
                    className="inline-flex max-w-full items-center gap-1 self-start text-lg font-medium text-accent-strong hover:underline"
                  >
                    <span className="truncate">{cargo.company.companyName}</span>
                    <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden />
                  </Link>
                  {companyLocation && <span className="text-sm text-muted">{companyLocation}</span>}
                  {cargo.review && (
                    <span className="inline-flex items-center gap-1 text-sm text-muted">
                      <Star size={14} className="fill-current text-warning" aria-hidden />
                      {cargo.review.rating != null ? `${cargo.review.rating.toFixed(1)} · ${cargo.review.count} ${t("common.reviews")}` : t("load.noReviewsYet")}
                    </span>
                  )}
                </div>
                {cargo.postedBy && (
                  <>
                    <Separator />
                    <div className="flex items-center gap-3">
                      <span className="flex size-10 items-center justify-center rounded-full bg-accent-soft text-accent-strong">
                        <User size={18} aria-hidden />
                      </span>
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate font-medium text-foreground">{cargo.postedBy.fullName}</span>
                        <span className="text-xs text-muted">{t(`account.team.roles.${cargo.postedBy.role}`)}</span>
                      </div>
                    </div>
                  </>
                )}
                <CargoContacts target={{ type: "cargo", id: cargo.id }} company={cargo.company} postedBy={cargo.postedBy} />
              </Card>
            ) : (
              <CompanyLockedNotice />
            ))}
        </aside>
      </div>
    </PageContainer>
  );
}
