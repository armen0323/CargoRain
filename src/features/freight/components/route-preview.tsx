"use client";

import { Clock, Route } from "lucide-react";
import { useTranslation } from "react-i18next";
import { RouteMap } from "@/components/cargo";
import useRoutePreview from "@/features/freight/hooks/useRoutePreview";
import { getGeoErrorMessage } from "@/helpers/utils/api-error";
import { formatDuration, formatPlaceName, formatRouteDistance } from "@/helpers/utils/cargo-format";

// The truck route between the picked points, with its length and drive time
// (mobile: add-freight/route-preview.tsx). No road isn't an error: the load
// can still be posted, it just has no distance.
export function RoutePreview({ pickUp, delivery }: { pickUp?: PlaceLocation; delivery?: PlaceLocation }) {
  const { t, i18n } = useTranslation();
  const { data: route, error } = useRoutePreview(pickUp, delivery);
  const hasBoth = !!pickUp && !!delivery;

  const info = !hasBoth ? (
    <p className="text-sm text-muted">{t("load.routePreviewHint")}</p>
  ) : error ? (
    <p className="text-sm text-danger">{getGeoErrorMessage(error, t)}</p>
  ) : !route ? (
    <p className="text-sm text-muted">{t("common.loading")}</p>
  ) : route.status === "no_route" || route.distanceM == null ? (
    <p className="text-sm text-warning">{t("load.noRoad")}</p>
  ) : (
    <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium text-foreground tabular-nums">
      <span className="inline-flex items-center gap-1.5">
        <Route size={16} className="text-muted" aria-hidden /> {formatRouteDistance(route.distanceM, i18n.language, t)}
      </span>
      {route.durationS != null && (
        <span className="inline-flex items-center gap-1.5">
          <Clock size={16} className="text-muted" aria-hidden /> {formatDuration(route.durationS, t)}
        </span>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-2">
      <RouteMap
        isStatic
        from={pickUp}
        to={delivery}
        fromLabel={pickUp ? formatPlaceName(pickUp) : undefined}
        toLabel={delivery ? formatPlaceName(delivery) : undefined}
        geometry={hasBoth && route?.status === "ok" ? route.geometry : null}
        className="aspect-[16/6] min-h-48"
      />
      <div className="px-1.5">{info}</div>
    </div>
  );
}
