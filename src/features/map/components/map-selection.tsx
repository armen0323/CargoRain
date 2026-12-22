"use client";

import { ArrowRight, Clock, Route, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Price } from "@/components/cargo";
import { Button, ButtonLink, Surface, Tooltip } from "@/components/ui";
import { getGeoErrorMessage } from "@/helpers/utils/api-error";
import { formatDuration, formatRouteDistance, parsePrice } from "@/helpers/utils/cargo-format";
import type { MapPost } from "../hooks/useMapPosts";

interface MapSelectionProps {
  post: MapPost;
  fromLabel: string;
  toLabel: string;
  route?: GeoRoute;
  error?: ApiError | null;
  // One of its places couldn't be found on the map
  isUnplaced: boolean;
  onClose: () => void;
}

// The chosen post over the map's bottom (under the map on phones): its road, price and the way in
export function MapSelection({ post, fromLabel, toLabel, route, error, isUnplaced, onClose }: MapSelectionProps) {
  const { t, i18n } = useTranslation();
  const isLoad = post.kind === "cargo";
  const price = parsePrice(isLoad ? post.cargo.price : post.truck.price);

  const road = () => {
    if (isUnplaced) return t("web.mapPage.unplaced");
    if (!post.to) return t("truck.anyDirection");
    if (error) return getGeoErrorMessage(error, t);
    if (!route) return t("common.loading");
    if (route.status === "no_route" || route.distanceM == null) return t("load.noRoad");
    return (
      <>
        <span className="inline-flex items-center gap-1.5">
          <Route size={16} aria-hidden /> {formatRouteDistance(route.distanceM, i18n.language, t)}
        </span>
        {route.durationS != null && (
          <span className="inline-flex items-center gap-1.5">
            <Clock size={16} aria-hidden /> {formatDuration(route.durationS, t)}
          </span>
        )}
      </>
    );
  };

  return (
    <Surface className="flex animate-toast-in flex-col gap-2 lg:shadow-popover">
      <div className="flex items-start gap-3">
        <h2 className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 text-base font-semibold text-foreground">
          {fromLabel} <ArrowRight size={16} className="shrink-0 text-muted" aria-hidden /> {toLabel}
        </h2>
        <Tooltip content={t("web.mapPage.closeRoute")}>
          <Button variant="ghost" size="xs" isIconOnly aria-label={t("web.mapPage.closeRoute")} onClick={onClose} className="-mt-1 -mr-1">
            <X size={16} aria-hidden />
          </Button>
        </Tooltip>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div role="status" className="flex min-w-0 flex-wrap gap-x-4 gap-y-1 text-sm text-muted tabular-nums">
          {road()}
        </div>
        <div className="ml-auto flex items-center gap-4 max-sm:w-full max-sm:justify-between">
          <Price price={price} short />
          <ButtonLink size="sm" href={isLoad ? `/freight/${post.id}` : `/truck/${post.id}`}>
            {t(isLoad ? "notifications.actions.viewLoad" : "notifications.actions.viewTruck")}
          </ButtonLink>
        </div>
      </div>
    </Surface>
  );
}
