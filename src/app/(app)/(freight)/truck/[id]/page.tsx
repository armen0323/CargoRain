"use client";

import { CalendarDays, ChevronRight, Clock, Compass, Heart, MapPin, Pencil, Phone, Route, Star, Trash2, Truck as TruckIcon, User, Weight } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { CompanyLockedNotice, PostedAge, RouteMap } from "@/components/cargo";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { Button, ButtonLink, Card, CardTitle, ConfirmDialog, ErrorState, NotFoundState, Separator, Skeleton, Tooltip } from "@/components/ui";
import { loadTypes } from "@/consts";
import { CargoContacts } from "@/features/freight/components/cargo-contacts";
import { useDeleteTruck, useToggleTruckFavorite, useTruckDetails } from "@/features/truck/hooks/useTruckActions";
import { isAccountApproved } from "@/helpers/utils/account-status";
import { getApiErrorMessage, isNotFoundError } from "@/helpers/utils/api-error";
import { cn } from "@/helpers/utils/cn";
import { formatDuration, formatNumber, formatPlaceName, formatPrice, formatRouteDistance, formatShortDate, getTruckTypeLabel, parsePrice } from "@/helpers/utils/cargo-format";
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

function FavoriteButton({ truck }: { truck: TruckDetails }) {
  const { t } = useTranslation();
  const { mutate, isPending } = useToggleTruckFavorite();
  const label = truck.isFavorite ? t("load.removeFromFavorites") : t("truck.addToFavorites");
  return (
    <Tooltip content={label} side="bottom">
      <Button
        variant="tertiary"
        isIconOnly
        aria-label={label}
        aria-pressed={truck.isFavorite}
        disabled={isPending}
        onClick={() => mutate({ id: truck.id, isFavorite: !truck.isFavorite })}
      >
        <Heart size={18} aria-hidden className={truck.isFavorite ? "fill-current text-danger" : undefined} />
      </Button>
    </Tooltip>
  );
}

// Mirrors the loaded page: map, start/destinations card, capacity card on the
// left; rate and facts card in the side column
function DetailsSkeleton() {
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]" aria-busy>
      <div className="flex min-w-0 flex-col gap-6">
        <Skeleton className="aspect-[16/7] rounded-3xl" />
        <Card className="flex flex-col gap-4" aria-hidden>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-6 w-40 max-w-full" />
          </div>
          <Separator />
          <Skeleton className="h-3 w-16" />
          <div className="flex items-center gap-3">
            <Skeleton className="size-5 rounded-full" />
            <Skeleton className="h-5 w-48 max-w-full" />
          </div>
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

// Mobile: app/(listings)/truck/[id].tsx. A truck post: where it starts, where it
// can go (each with its road route; picking one shows it on the map), capacity
// and rate, and who offers it. Own posts get Edit and Delete; approved customer
// and combo companies can save others' posts to favorites.
export default function TruckDetailsPage() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const { data: truck, isLoading, error, refetch, isRefetching } = useTruckDetails(id);
  // Favorites need an approved customer or combo company (403 otherwise)
  const canFavorite = useAuthStore((s) => isAccountApproved(s.user) && (s.user?.companyType === "customer" || s.user?.companyType === "combo"));
  // The destination whose route the map shows
  const [selected, setSelected] = useState(0);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const deleteTruck = useDeleteTruck();
  const back = { href: "/board?view=carrier", label: t("tabs.board") };
  const locale = i18n.language;

  if (isLoading) {
    return (
      <PageContainer>
        <PageHeader title={t("truck.truckDetails")} back={back} />
        <DetailsSkeleton />
      </PageContainer>
    );
  }

  // Expired, frozen, covered or deleted (404), or a malformed id (400): usually an old notification or link
  if (error || !truck) {
    return (
      <PageContainer>
        <PageHeader title={t("truck.truckDetails")} back={back} />
        {isNotFoundError(error) ? (
          <NotFoundState
            title={t("truck.notAvailableTitle")}
            description={t("truck.notAvailableDesc")}
            action={
              <ButtonLink href="/board?view=carrier" variant="primary">
                {t("web.notFoundAction")}
              </ButtonLink>
            }
          />
        ) : (
          <ErrorState title={t("truck.detailsLoadFailed")} description={error ? getApiErrorMessage(error, t) : undefined} onRetry={() => refetch()} isRetrying={isRefetching} />
        )}
      </PageContainer>
    );
  }

  const price = parsePrice(truck.price);
  const destinations = truck.destinations ?? [];
  const shown = destinations.length ? destinations[Math.min(selected, destinations.length - 1)] : undefined;
  const route = shown?.route;
  const shipmentLabel = loadTypes.find((o) => o.value === truck.shipmentType)?.label;
  const contactPhone = truck.postedBy?.phoneNumber || truck.company?.phoneNumber || undefined;
  const companyLocation = [truck.company?.city, truck.company?.country].filter(Boolean).join(", ");
  const from = formatPlaceName(truck.from);
  const to = shown ? formatPlaceName(shown) : t("truck.anyDirection");

  return (
    <PageContainer>
      <PageHeader
        title={from}
        description={`${t("truck.truckNumber")} #${truck.truckNumber}`}
        back={back}
        actions={
          <>
            {!truck.isMine && canFavorite && <FavoriteButton truck={truck} />}
            {truck.isMine && (
              <>
                <ButtonLink href={`/truck/edit-truck?id=${truck.id}`} variant="secondary">
                  <Pencil size={16} aria-hidden /> {t("common.edit")}
                </ButtonLink>
                <Button variant="danger-soft" onClick={() => setIsDeleteOpen(true)}>
                  <Trash2 size={16} aria-hidden /> {t("common.delete")}
                </Button>
              </>
            )}
          </>
        }
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <RouteMap
            from={truck.from}
            to={shown}
            fromLabel={from}
            toLabel={shown ? to : undefined}
            geometry={route?.geometry}
            aria-label={`${from} → ${to}`}
            className="aspect-[16/7]"
          />

          <Card className="flex flex-col gap-4">
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-xs font-medium text-muted">{t("truck.from")}</span>
              <span className="text-lg font-semibold text-foreground">{from}</span>
              {truck.from?.address && <span className="text-sm text-muted">{truck.from.address}</span>}
            </div>
            <Separator />
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-muted">{t("truck.to")}</span>
              {destinations.length === 0 ? (
                <span className="inline-flex items-center gap-2 text-base font-semibold text-foreground">
                  <Compass size={18} className="text-muted" aria-hidden /> {t("truck.anyDirection")}
                </span>
              ) : (
                <ul className="-mx-2 flex flex-col">
                  {destinations.map((destination, index) => {
                    const isShown = destination === shown;
                    return (
                      <li key={`${destination.address}-${index}`}>
                        <button
                          type="button"
                          aria-pressed={isShown}
                          disabled={destinations.length === 1}
                          onClick={() => setSelected(index)}
                          className="flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left transition-colors enabled:hover:bg-default-soft focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                        >
                          <MapPin size={20} className={cn("shrink-0", isShown ? "fill-accent-soft text-accent-strong" : "text-muted")} aria-hidden />
                          <span className="flex min-w-0 flex-1 flex-col">
                            <span className="truncate text-base font-semibold text-foreground">{formatPlaceName(destination)}</span>
                            {destination.address && <span className="truncate text-xs text-muted">{destination.address}</span>}
                          </span>
                          {destination.route && <span className="shrink-0 text-xs text-muted tabular-nums">{formatRouteDistance(destination.route.distanceM, locale, t)}</span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </Card>

          <Card className="flex flex-col gap-4">
            <CardTitle as="h2">{t("truck.truckAndCapacity")}</CardTitle>
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Spec label={t("truck.capacityType")} value={shipmentLabel ? t(shipmentLabel) : truck.shipmentType} />
              <Spec label={t("truck.freeVolume")} value={`${formatNumber(truck.volume, locale)} ${t("common.meter")}³`} />
              <Spec label={t("load.commodity")} value={truck.comodity || "—"} />
              <Spec label={t("truck.truckNumber")} value={`#${truck.truckNumber}`} />
            </dl>
          </Card>

          {truck.comment && (
            <Card className="flex flex-col gap-3">
              <CardTitle as="h2">{t("load.comment")}</CardTitle>
              <p className="text-base whitespace-pre-line text-foreground">{truck.comment}</p>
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
                <PostedAge iso={truck.editedAt ?? truck.createdAt} />
              </span>
            </div>
            <div className="grid gap-4">
              <Fact icon={<CalendarDays size={18} />} label={t("truck.availableFrom")} value={formatShortDate(truck.departureDate, locale)} />
              <Fact icon={<TruckIcon size={18} />} label={t("load.truckType")} value={getTruckTypeLabel(truck.truckType, t)} />
              <Fact icon={<Weight size={18} />} label={t("load.weight")} value={`${formatNumber(truck.weight, locale)} ${t("common.kg")}`} />
              <Fact
                icon={<Route size={18} />}
                label={t("load.route")}
                value={route ? formatRouteDistance(route.distanceM, locale, t) : destinations.length ? t("load.distanceUnknown") : "—"}
              />
            </div>
            {route?.durationS != null && <p className="text-sm text-muted">{t("load.driveTime", { duration: formatDuration(route.durationS, t) })}</p>}
            {!truck.isMine && contactPhone && (
              <ButtonLink href={getPhoneUrl(contactPhone)} size="lg" fullWidth onClick={() => trackContactTap("truck", truck.id, "phone")}>
                <Phone size={18} aria-hidden /> {t("load.callContact")}
              </ButtonLink>
            )}
          </Card>

          {/* Who offers it — left out by the API until the viewer's account is approved */}
          {!truck.isMine &&
            (truck.company ? (
              <Card className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-muted">{t("truck.offeredBy")}</span>
                  <Link
                    href={`/company/${encodeURIComponent(truck.company.id)}`}
                    className="inline-flex max-w-full items-center gap-1 self-start text-lg font-medium text-accent-strong hover:underline"
                  >
                    <span className="truncate">{truck.company.companyName}</span>
                    <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden />
                  </Link>
                  {companyLocation && <span className="text-sm text-muted">{companyLocation}</span>}
                  {truck.rating && (
                    <span className="inline-flex items-center gap-1 text-sm text-muted">
                      <Star size={14} className={truck.rating.average != null ? "fill-current text-warning" : "text-muted"} aria-hidden />
                      {truck.rating.average != null ? `${truck.rating.average.toFixed(1)} · ${t("company.reviewsCount", { count: truck.rating.count })}` : t("load.noReviewsYet")}
                    </span>
                  )}
                </div>
                {truck.postedBy && (
                  <>
                    <Separator />
                    <div className="flex items-center gap-3">
                      <span className="flex size-10 items-center justify-center rounded-full bg-accent-soft text-accent-strong">
                        <User size={18} aria-hidden />
                      </span>
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate font-medium text-foreground">{truck.postedBy.fullName}</span>
                        <span className="text-xs text-muted">{t(`account.team.roles.${truck.postedBy.role}`)}</span>
                      </div>
                    </div>
                  </>
                )}
                <CargoContacts target={{ type: "truck", id: truck.id }} company={truck.company} postedBy={truck.postedBy} />
              </Card>
            ) : (
              <CompanyLockedNotice />
            ))}
        </aside>
      </div>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title={t("truck.deleteTruckTitle")}
        description={t("truck.deleteTruckDesc")}
        confirmLabel={t("truck.deleteTruck")}
        isDestructive
        isPending={deleteTruck.isPending}
        onConfirm={() =>
          deleteTruck.mutate(truck.id, {
            onSuccess: () => {
              setIsDeleteOpen(false);
              router.push("/my-shipments");
            },
          })
        }
      />
    </PageContainer>
  );
}
