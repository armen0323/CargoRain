"use client";

import { Box, CalendarDays, Clock, Hash, Heart, Layers, Pencil, ScanBox, Trash2, Truck, Weight } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { CompanyLockedNotice, PostedAge, RouteHeadline, RouteMap } from "@/components/cargo";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { ShareButton } from "@/components/share-button";
import { Button, ButtonLink, Card, Chip, ConfirmDialog, ErrorState, FactGrid, FactTile, NotFoundState, Surface, TonePill, Tooltip } from "@/components/ui";
import { columns, DetailsSkeleton, mapSize, pageSpacing, PostComment, SafetyTip } from "@/features/freight/components/details-layout";
import { PaymentTermsCard } from "@/features/freight/components/payment-terms-card";
import { PostCompanyCard } from "@/features/freight/components/post-company-card";
import { PostContactBar, PostPriceCard } from "@/features/freight/components/post-price-card";
import { getLoadSummary, getMainContact } from "@/features/freight/components/post-summary";
import { useCargoDetails, useToggleFavorite } from "@/features/freight/hooks/useCargoDetails";
import { useDeleteCargo } from "@/features/my-shipments/hooks/useCargoActions";
import { MakeOffer, ReceivedOffersLink } from "@/features/offers/components/load-offers";
import { useAccountRole, useMyMemberId } from "@/features/team/hooks/useTeam";
import { canManageListing } from "@/features/team/permissions";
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

function FavoriteButton({ cargo }: { cargo: CargoDetails }) {
  const { t } = useTranslation();
  const { mutate, isPending } = useToggleFavorite(cargo.id);
  const label = cargo.isFavorite ? t("load.removeFromFavorites") : t("company.addToFavorites");
  return (
    <Tooltip content={label} side="bottom">
      <Button variant="surface" aria-label={label} aria-pressed={cargo.isFavorite} disabled={isPending} onClick={() => mutate(!cargo.isFavorite)}>
        <Heart size={20} aria-hidden className={cargo.isFavorite ? "fill-current text-danger" : undefined} />
        <span className="max-sm:hidden">{cargo.isFavorite ? t("web.loadPage.saved") : t("common.save")}</span>
      </Button>
    </Tooltip>
  );
}

// Region and country under the place name; a place the server doesn't know keeps the poster's address
const getPlaceLine = (point: CargoDetailsPoint | null) => {
  if (!point?.settlement) return undefined;
  return [point.region, point.country].filter(Boolean).join(", ") || point.address;
};

// 0: the load is picked up today, 1: tomorrow; null until the client's clock is known
function useDaysToPickUp(cargo: CargoDetails) {
  const now = useNow();
  return now != null ? daysFrom(now, cargo.pickUpDate) : null;
}

// Its number, age and whether it leaves today, beside the way back
function LoadMeta({ cargo }: { cargo: CargoDetails }) {
  const { t } = useTranslation();
  const days = useDaysToPickUp(cargo);
  return (
    <>
      {cargo.shipmentNumber != null && (
        <Chip variant="surface" className="tabular-nums">
          <Hash size={14} aria-hidden />
          <span className="sr-only">{t("load.shipmentNumber")}</span>
          {cargo.shipmentNumber}
        </Chip>
      )}
      <Chip variant="surface">
        <Clock size={14} aria-hidden />
        <PostedAge iso={getCargoAgeDate(cargo)} className="text-sm text-foreground" />
      </Chip>
      {(days === 0 || days === 1) && (
        <TonePill tone="green" icon={CalendarDays}>
          {t(days === 0 ? "web.loadPage.loadsToday" : "web.loadPage.loadsTomorrow")}
        </TonePill>
      )}
    </>
  );
}

function LoadActions({ cargo }: { cargo: CargoDetails }) {
  // Favorites need an approved company (the API answers 403 ACCOUNT_NOT_APPROVED before that)
  const isApproved = useAuthStore((s) => isAccountApproved(s.user));
  const role = useAccountRole();
  const myMemberId = useMyMemberId();
  const share = <ShareButton kind="freight" id={cargo.id} title={`${formatPlaceName(cargo.pickUp)} → ${formatPlaceName(cargo.delivery)}`} />;
  if (cargo.isMine) {
    return (
      <>
        {share}
        {canManageListing(cargo, role, myMemberId) && <OwnerActions cargo={cargo} />}
      </>
    );
  }
  return (
    <>
      {share}
      {isApproved && <FavoriteButton cargo={cargo} />}
    </>
  );
}

// Edit and Delete on the company's own load
function OwnerActions({ cargo }: { cargo: CargoDetails }) {
  const { t } = useTranslation();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const { mutate, isPending } = useDeleteCargo();
  return (
    <>
      <ButtonLink href={`/freight/edit-freight?id=${cargo.id}`} variant="surface">
        <Pencil size={16} aria-hidden /> {t("common.edit")}
      </ButtonLink>
      <Tooltip content={t("load.deleteFreight")} side="bottom">
        <Button variant="danger-soft" isIconOnly aria-label={t("load.deleteFreight")} onClick={() => setIsOpen(true)}>
          <Trash2 size={18} aria-hidden />
        </Button>
      </Tooltip>
      <ConfirmDialog
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        title={t("myShipments.deleteLoadTitle")}
        description={t("myShipments.deleteLoadDesc")}
        confirmLabel={t("myShipments.deleteLoad")}
        isDestructive
        isPending={isPending}
        onConfirm={() =>
          mutate(cargo.id, {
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

// The route and its map in one tinted frame. The map takes the height the screen leaves it
function LoadRoute({ cargo }: { cargo: CargoDetails }) {
  const { t, i18n } = useTranslation();
  const { route } = cargo;
  const from = formatPlaceName(cargo.pickUp);
  const to = formatPlaceName(cargo.delivery);
  return (
    <Surface variant="tint" padding="none" className="flex min-w-0 flex-col p-2 md:flex-1">
      <div className="px-2 pt-2 pb-4 sm:px-3">
        <RouteHeadline
          from={{ name: from, place: getPlaceLine(cargo.pickUp) }}
          to={{ name: to, place: getPlaceLine(cargo.delivery) }}
          distance={route ? formatRouteDistance(route.distanceM, i18n.language, t) : t("load.distanceUnknown")}
          duration={route?.durationS != null ? t("web.loadPage.about", { duration: formatDuration(route.durationS, t) }) : undefined}
        />
      </div>
      <RouteMap from={cargo.pickUp} to={cargo.delivery} fromLabel={from} toLabel={to} geometry={route?.geometry} aria-label={`${from} → ${to}`} className={mapSize} />
    </Surface>
  );
}

// The six facts of the load
function LoadFacts({ cargo, ...grid }: { cargo: CargoDetails; isColumn?: boolean; className?: string }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const days = useDaysToPickUp(cargo);
  const pickUpDate = new Date(cargo.pickUpDate);
  // Our own month names, as on the Board: not every browser has Armenian ones
  const day = `${pickUpDate.getDate()}\u00a0${t("web.datePicker.monthsShort").split(",")[pickUpDate.getMonth()]}`;
  const near = days === 0 ? t("web.boardPage.today") : days === 1 ? t("web.boardPage.tomorrow") : null;
  const type = cargo.shipmentType.toLowerCase();
  const isKnownType = type === "ftl" || type === "ltl";
  return (
    <FactGrid {...grid}>
      <FactTile icon={CalendarDays} tone="green" label={t("web.loadPage.pickUpDay")} value={near ? `${near}, ${day}` : day} shortValue={day} />
      <FactTile
        icon={Truck}
        tone="teal"
        label={t("web.loadPage.truck")}
        value={getTruckTypeLabel(cargo.truckType, t)}
        shortValue={cargo.truckType.toLowerCase() === "refrigerated" ? t("web.loadPage.reeferShort") : undefined}
      />
      <FactTile icon={Weight} tone="amber" label={t("load.weight")} value={`${formatNumber(cargo.weight, locale)} ${t("common.kg")}`} />
      <FactTile icon={ScanBox} tone="violet" label={t("load.volume")} value={`${formatNumber(cargo.volume, locale)} ${t("common.meter")}³`} />
      <FactTile
        icon={Layers}
        tone="indigo"
        label={t("load.freightType")}
        shortLabel={t("web.loadPage.type")}
        value={isKnownType ? t(`web.loadPage.${type}`) : cargo.shipmentType}
        shortValue={isKnownType ? t(`web.loadPage.${type}Short`) : undefined}
      />
      <FactTile icon={Box} tone="orange" label={t("web.loadPage.commodity")} value={cargo.comodity || t("web.loadPage.notSet")} isEmpty={!cargo.comodity} />
    </FactGrid>
  );
}

// Phones: one column, the price and "Call" stay at the bottom
export default function FreightDetailsPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const { data: cargo, isLoading, error, refetch, isRefetching } = useCargoDetails(id, { every: LIVE_LISTING_MS });
  const back = useBack({ href: "/board", label: t("tabs.board") });

  if (isLoading) {
    return (
      <PageContainer className={pageSpacing}>
        <PageHeader title={t("load.loadDetails")} back={back} isTitleInContent />
        <DetailsSkeleton />
      </PageContainer>
    );
  }

  if (error || !cargo) {
    const isGone = isNotFoundError(error);
    return (
      <PageContainer className={pageSpacing}>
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

  const title = `${formatPlaceName(cargo.pickUp)} → ${formatPlaceName(cargo.delivery)}`;
  // Left out by the API until the viewer's account is approved
  const company = cargo.isMine ? undefined : cargo.company;
  const post = getLoadSummary(cargo);
  const hasContact = !!getMainContact(post);

  return (
    <PageContainer className={pageSpacing}>
      <PageHeader title={title} back={back} isTitleInContent meta={<LoadMeta cargo={cargo} />} actions={<LoadActions cargo={cargo} />} />
      <div className={columns}>
        <div className="flex min-w-0 flex-col gap-4">
          <LoadRoute cargo={cargo} />
          {/* With no company to show, the facts fill the side column */}
          <LoadFacts cargo={cargo} className={company ? undefined : "xl:hidden"} />
          {cargo.comment && <PostComment comment={cargo.comment} />}
        </div>

        {/* md: the poster beside the price; xl: one column, the price first */}
        <aside className={cn("flex min-w-0 flex-col gap-4", company && "md:max-xl:grid md:max-xl:grid-cols-2 md:max-xl:grid-rows-[auto_1fr]")}>
          <PostPriceCard post={post} className={cn(hasContact && "max-md:hidden", company && "md:max-xl:col-start-2")} />
          {cargo.isMine ? <ReceivedOffersLink cargoId={cargo.id} /> : <MakeOffer cargo={cargo} />}
          <PaymentTermsCard payment={cargo.payment} />
          {company && <PostCompanyCard post={post} className="md:max-xl:col-start-1 md:max-xl:row-span-2 md:max-xl:row-start-1" />}
          {!cargo.isMine && !company && (
            <Card padding="lg" className="border border-border/60">
              <CompanyLockedNotice />
            </Card>
          )}
          {!company && <LoadFacts cargo={cargo} isColumn={cargo.isMine} className="flex-1 max-xl:hidden" />}
          {!cargo.isMine && <SafetyTip />}
        </aside>
      </div>
      {hasContact && <PostContactBar post={post} />}
    </PageContainer>
  );
}
