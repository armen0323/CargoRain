"use client";

import { Box, CalendarDays, Clock, Hash, Heart, Layers, Pencil, Trash2, Truck as TruckIcon } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { CapacityCard, CompanyLockedNotice, DestinationChips, PostedAge, RouteHeadline, RouteMap } from "@/components/cargo";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { ShareButton } from "@/components/share-button";
import { Button, ButtonLink, Card, Chip, ConfirmDialog, ErrorState, FactGrid, FactTile, NotFoundState, Surface, TonePill, Tooltip } from "@/components/ui";
import { columns, DetailsSkeleton, mapSize, pageSpacing, PostComment, SafetyTip } from "@/features/freight/components/details-layout";
import { PaymentTermsCard } from "@/features/freight/components/payment-terms-card";
import { PostCompanyCard } from "@/features/freight/components/post-company-card";
import { PostContactBar, PostPriceCard } from "@/features/freight/components/post-price-card";
import { getMainContact, getTruckSummary } from "@/features/freight/components/post-summary";
import { useAccountRole, useMyMemberId } from "@/features/team/hooks/useTeam";
import { canManageListing } from "@/features/team/permissions";
import { useDeleteTruck, useToggleTruckFavorite, useTruckDetails } from "@/features/truck/hooks/useTruckActions";
import { useNow } from "@/helpers/hooks/useNow";
import { useBack } from "@/helpers/hooks/useBack";
import { isAccountApproved } from "@/helpers/utils/account-status";
import { getApiErrorMessage, isNotFoundError } from "@/helpers/utils/api-error";
import { formatDuration, formatNumber, formatPlaceName, formatRouteDistance, getCargoAgeDate, getTruckTypeLabel } from "@/helpers/utils/cargo-format";
import { cn } from "@/helpers/utils/cn";
import { daysFrom } from "@/helpers/utils/days";
import { LIVE_LISTING_MS } from "@/helpers/utils/live-polling";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "@/i18next/navigation";

type Destination = TruckDetails["destinations"][number];

function FavoriteButton({ truck }: { truck: TruckDetails }) {
  const { t } = useTranslation();
  const { mutate, isPending } = useToggleTruckFavorite();
  const label = truck.isFavorite ? t("load.removeFromFavorites") : t("truck.addToFavorites");
  return (
    <Tooltip content={label} side="bottom">
      <Button variant="surface" aria-label={label} aria-pressed={truck.isFavorite} disabled={isPending} onClick={() => mutate({ id: truck.id, isFavorite: !truck.isFavorite })}>
        <Heart size={20} aria-hidden className={truck.isFavorite ? "fill-current text-danger" : undefined} />
        <span className="max-sm:hidden">{truck.isFavorite ? t("web.loadPage.saved") : t("common.save")}</span>
      </Button>
    </Tooltip>
  );
}

// Edit and Delete on the company's own truck
function OwnerActions({ truck }: { truck: TruckDetails }) {
  const { t } = useTranslation();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const { mutate, isPending } = useDeleteTruck();
  return (
    <>
      <ButtonLink href={`/truck/edit-truck?id=${truck.id}`} variant="surface">
        <Pencil size={16} aria-hidden /> {t("common.edit")}
      </ButtonLink>
      <Tooltip content={t("truck.deleteTruck")} side="bottom">
        <Button variant="danger-soft" isIconOnly aria-label={t("truck.deleteTruck")} onClick={() => setIsOpen(true)}>
          <Trash2 size={18} aria-hidden />
        </Button>
      </Tooltip>
      <ConfirmDialog
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        title={t("truck.deleteTruckTitle")}
        description={t("truck.deleteTruckDesc")}
        confirmLabel={t("truck.deleteTruck")}
        isDestructive
        isPending={isPending}
        onConfirm={() =>
          mutate(truck.id, {
            onSuccess: () => {
              setIsOpen(false);
              router.push("/my-shipments");
            },
          })
        }
      />
    </>
  );
}

// 0: the truck is free today, 1: tomorrow; null until the client's clock is known
function useDaysToFree(truck: TruckDetails) {
  const now = useNow();
  return now != null ? daysFrom(now, truck.departureDate) : null;
}

// Its number, age and whether it is free by now, beside the way back
function TruckMeta({ truck }: { truck: TruckDetails }) {
  const { t } = useTranslation();
  const days = useDaysToFree(truck);
  return (
    <>
      <Chip variant="surface" className="tabular-nums">
        <Hash size={14} aria-hidden />
        <span className="sr-only">{t("truck.truckNumber")}</span>
        {truck.truckNumber}
      </Chip>
      <Chip variant="surface">
        <Clock size={14} aria-hidden />
        <PostedAge iso={getCargoAgeDate(truck)} className="text-sm text-foreground" />
      </Chip>
      {(days === 0 || days === 1) && (
        <TonePill tone="green" icon={CalendarDays}>
          {t(days === 0 ? "web.truckPage.freeToday" : "web.truckPage.freeTomorrow")}
        </TonePill>
      )}
    </>
  );
}

// Region and country under the place name; a place the server doesn't know keeps the poster's address
const getPlaceLine = (point: TruckDetails["from"]) => (point.settlement ? [point.region, point.country].filter(Boolean).join(", ") || point.address : undefined);

interface TruckRouteProps {
  truck: TruckDetails;
  // The destination on the map; none: the truck takes any direction
  shown?: Destination;
  onSelect: (index: number) => void;
}

// Where the truck is, where it can go and the road there, in one tinted frame. The map takes the
// height the screen leaves it
function TruckRoute({ truck, shown, onSelect }: TruckRouteProps) {
  const { t, i18n } = useTranslation();
  const { destinations } = truck;
  const route = shown?.route;
  const from = formatPlaceName(truck.from);
  const to = shown ? formatPlaceName(shown) : t("truck.anyDirection");
  const getDistance = (destination: Destination) => (destination.route ? formatRouteDistance(destination.route.distanceM, i18n.language, t) : undefined);
  return (
    <Surface variant="tint" padding="none" className="flex min-w-0 flex-col p-2 md:flex-1">
      <div className="flex min-w-0 flex-col gap-3 px-2 pt-2 pb-3 sm:px-3">
        <RouteHeadline
          from={{ name: from, place: getPlaceLine(truck.from), label: t("truck.from") }}
          to={{ name: to, place: shown && getPlaceLine(shown), label: t("web.truckPage.destination") }}
          distance={shown && (getDistance(shown) ?? t("load.distanceUnknown"))}
          duration={route?.durationS != null ? t("web.loadPage.about", { duration: formatDuration(route.durationS, t) }) : undefined}
          isAnywhere={!shown}
        />
        {shown && destinations.length > 1 && (
          <DestinationChips
            label={t("web.truckPage.destinations")}
            items={destinations.map((destination) => ({ name: formatPlaceName(destination), distance: getDistance(destination) }))}
            value={destinations.indexOf(shown)}
            onChange={onSelect}
          />
        )}
      </div>
      <RouteMap from={truck.from} to={shown} fromLabel={from} toLabel={shown ? to : undefined} geometry={route?.geometry} aria-label={`${from} → ${to}`} className={mapSize} />
    </Surface>
  );
}

// How much the truck can take, and its four facts. In the side column (isStacked) one under the other
function TruckFacts({ truck, isStacked, className }: { truck: TruckDetails; isStacked?: boolean; className?: string }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const days = useDaysToFree(truck);
  const date = new Date(truck.departureDate);
  // Our own month names, as on the Board: not every browser has Armenian ones
  const day = `${date.getDate()}\u00a0${t("web.datePicker.monthsShort").split(",")[date.getMonth()]}`;
  const near = days === 0 ? t("web.boardPage.today") : days === 1 ? t("web.boardPage.tomorrow") : null;
  const type = truck.shipmentType.toLowerCase();
  const isKnownType = type === "ftl" || type === "ltl";
  return (
    <div
      className={cn(
        "grid min-w-0 grid-cols-1 gap-3 tall:gap-4",
        isStacked ? "grid-rows-[auto_1fr]" : "md:grid-cols-[minmax(0,3fr)_minmax(0,4.25fr)] 2xl:grid-cols-[minmax(0,4fr)_minmax(0,5fr)]",
        className,
      )}
    >
      <CapacityCard
        weight={{ value: formatNumber(truck.weight, locale), unit: t("common.kg"), label: t("truck.freeWeight") }}
        volume={{ value: formatNumber(truck.volume, locale), unit: `${t("common.meter")}³`, label: t("truck.freeVolume") }}
        truckType={truck.truckType}
        isStacked={isStacked}
      />
      <FactGrid isPairs isColumn={isStacked}>
        <FactTile icon={CalendarDays} tone="green" label={t("truck.availableFrom")} value={near ? `${near}, ${day}` : day} shortValue={day} />
        <FactTile
          icon={TruckIcon}
          tone="teal"
          label={t("web.loadPage.truck")}
          value={getTruckTypeLabel(truck.truckType, t)}
          shortValue={truck.truckType === "Refrigerated" ? t("web.loadPage.reeferShort") : undefined}
        />
        <FactTile
          icon={Layers}
          tone="indigo"
          label={t("truck.capacityType")}
          shortLabel={t("web.truckPage.space")}
          value={isKnownType ? t(`web.loadPage.${type}`) : truck.shipmentType}
          shortValue={isKnownType ? t(`web.loadPage.${type}Short`) : undefined}
        />
        <FactTile
          icon={Box}
          tone="orange"
          label={t("web.truckPage.goods")}
          shortLabel={t("web.truckPage.goodsShort")}
          value={truck.comodity || t("web.loadPage.notSet")}
          isEmpty={!truck.comodity}
        />
      </FactGrid>
    </div>
  );
}

// Mobile: app/(listings)/truck/[id].tsx. A truck post: where it is and can go (picking a destination
// shows its route), what it can take, the rate and who offers it. Own posts get Edit and Delete;
// approved customer and combo companies can save others' posts to favorites.
// Phones: one column, the price and the main contact stay at the bottom
export default function TruckDetailsPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const { data: truck, isLoading, error, refetch, isRefetching } = useTruckDetails(id, { every: LIVE_LISTING_MS });
  const role = useAccountRole();
  const myMemberId = useMyMemberId();
  // Favorites need an approved customer or combo company (403 otherwise)
  const canFavorite = useAuthStore((s) => isAccountApproved(s.user) && (s.user?.companyType === "customer" || s.user?.companyType === "combo"));
  // The destination whose route the map shows
  const [selected, setSelected] = useState(0);
  const back = useBack({ href: "/board?view=carrier", label: t("tabs.board") });

  if (isLoading) {
    return (
      <PageContainer className={pageSpacing}>
        <PageHeader title={t("truck.truckDetails")} back={back} isTitleInContent />
        <DetailsSkeleton />
      </PageContainer>
    );
  }

  // Expired, frozen, covered or deleted (404), or a malformed id (400): usually an old notification or link
  if (error || !truck) {
    return (
      <PageContainer className={pageSpacing}>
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

  const shown: Destination | undefined = truck.destinations[selected] ?? truck.destinations[0];
  const title = `${formatPlaceName(truck.from)} → ${shown ? formatPlaceName(shown) : t("truck.anyDirection")}`;
  // Left out by the API until the viewer's account is approved
  const company = truck.isMine ? undefined : truck.company;
  const post = getTruckSummary(truck, shown?.route?.distanceM);
  const hasContact = !!getMainContact(post);

  return (
    <PageContainer className={pageSpacing}>
      <PageHeader
        title={title}
        back={back}
        isTitleInContent
        meta={<TruckMeta truck={truck} />}
        actions={
          <>
            <ShareButton kind="truck" id={truck.id} title={title} />
            {truck.isMine ? canManageListing(truck, role, myMemberId) && <OwnerActions truck={truck} /> : canFavorite && <FavoriteButton truck={truck} />}
          </>
        }
      />
      <div className={columns}>
        <div className="flex min-w-0 flex-col gap-4">
          <TruckRoute truck={truck} shown={shown} onSelect={setSelected} />
          {/* With no company to show, the facts fill the side column */}
          <TruckFacts truck={truck} className={company ? undefined : "xl:hidden"} />
          {truck.comment && <PostComment comment={truck.comment} />}
        </div>

        {/* md: the company beside the price; xl: one column, the price first */}
        <aside className={cn("flex min-w-0 flex-col gap-4", company && "md:max-xl:grid md:max-xl:grid-cols-2 md:max-xl:grid-rows-[auto_1fr]")}>
          <PostPriceCard post={post} className={cn(hasContact && "max-md:hidden", company && "md:max-xl:col-start-2")} />
          <PaymentTermsCard payment={truck.payment} />
          {company && <PostCompanyCard post={post} hasReviews className="md:max-xl:col-start-1 md:max-xl:row-span-2 md:max-xl:row-start-1" />}
          {!truck.isMine && !company && (
            <Card padding="lg" className="border border-border/60">
              <CompanyLockedNotice />
            </Card>
          )}
          {!company && <TruckFacts truck={truck} isStacked className="flex-1 max-xl:hidden" />}
          {!truck.isMine && <SafetyTip />}
        </aside>
      </div>
      {hasContact && <PostContactBar post={post} />}
    </PageContainer>
  );
}
