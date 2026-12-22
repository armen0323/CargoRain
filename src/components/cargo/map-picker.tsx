"use client";

import { useQuery } from "@tanstack/react-query";
import { CircleAlert, Crosshair, MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, Dialog, DialogFooter, IconBadge, Spinner } from "@/components/ui";
import { geoPlaceToLocation } from "@/helpers/hooks/useSearchAddress";
import { getGeoErrorMessage } from "@/helpers/utils/api-error";
import { geoService } from "@/services/geo.service";
import { useSettingsStore } from "@/store/settings.store";
import { DEFAULT_MAP_CENTER, MapMarker, RoutePin, useMapBase } from "./map-base";

interface MapPickerDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  // The current place, so the map opens on it
  initial?: PlaceLocation;
  onPick: (place: PlaceLocation) => void;
}

// Choose a place by clicking the map (mobile: freight/pick-location.tsx): the nearest settlement
// (GET /geo/reverse) names it, the clicked point itself is kept as its coordinates
export function MapPickerDialog({ isOpen, onOpenChange, initial, onPick }: MapPickerDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} size="xl" variant="sheet" title={t("load.chooseOnMap")}>
      <Picker
        initial={initial}
        onCancel={() => onOpenChange(false)}
        onPick={(place) => {
          onPick(place);
          onOpenChange(false);
        }}
      />
    </Dialog>
  );
}

function Picker({ initial, onCancel, onPick }: { initial?: PlaceLocation; onCancel: () => void; onPick: (place: PlaceLocation) => void }) {
  const { t } = useTranslation();
  const locale = useSettingsStore((s) => s.locale);
  const containerRef = useRef<HTMLDivElement>(null);
  const { base, hasFailed } = useMapBase(containerRef, {
    gestures: "free",
    center: initial ? [initial.lng, initial.lat] : DEFAULT_MAP_CENTER,
    zoom: initial ? 10 : 6,
  });
  const [point, setPoint] = useState<GeoPoint | undefined>(initial && { lat: initial.lat, lng: initial.lng });
  const isInitial = !!initial && point?.lat === initial.lat && point?.lng === initial.lng;

  useEffect(() => {
    if (!base) return;
    const { map } = base;
    const onClick = ({ lngLat }: { lngLat: { wrap: () => GeoPoint } }) => {
      const { lat, lng } = lngLat.wrap();
      setPoint({ lat, lng });
    };
    map.getCanvas().style.cursor = "crosshair";
    map.on("click", onClick);
    return () => {
      map.off("click", onClick);
    };
  }, [base]);

  const reverse = useQuery<GeoReverseResponse, ApiError>({
    queryKey: ["geo", "reverse", point?.lat, point?.lng, locale],
    queryFn: ({ signal }) => geoService.reverse(point as GeoPoint, signal),
    enabled: !!point && !isInitial,
    retry: false,
  });
  const found = isInitial ? undefined : reverse.data?.result;
  // What Confirm returns; undefined while there is nothing to confirm
  const place: PlaceLocation | undefined = isInitial ? initial : point && found && !reverse.isFetching ? { ...geoPlaceToLocation(found), ...point } : undefined;

  const status = () => {
    if (hasFailed) return <StatusLine icon={<CircleAlert size={20} className="text-warning" aria-hidden />}>{t("web.mapPage.unavailable")}</StatusLine>;
    if (!point) return <StatusLine icon={<Crosshair size={20} className="text-accent" aria-hidden />}>{t("web.mapPage.pickHint")}</StatusLine>;
    if (reverse.isFetching) return <StatusLine icon={<Spinner size="sm" />}>{t("load.findingPlace")}</StatusLine>;
    if (reverse.error && !isInitial) return <StatusLine icon={<CircleAlert size={20} className="text-danger" aria-hidden />}>{getGeoErrorMessage(reverse.error, t)}</StatusLine>;
    if (!place) return <StatusLine icon={<CircleAlert size={20} className="text-warning" aria-hidden />}>{t("load.noSettlementNearby")}</StatusLine>;
    const title = found?.settlementName ?? place.address;
    const subtitle = [found?.regionName, found?.countryName].filter((part) => part && part !== title).join(", ");
    return (
      <>
        <IconBadge icon={MapPin} tone="gradient" size="md" />
        <span className="flex min-w-0 flex-col">
          <span className="line-clamp-2 text-base font-semibold text-foreground">{title}</span>
          {subtitle && <span className="truncate text-sm text-muted">{subtitle}</span>}
        </span>
      </>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      {!hasFailed && (
        <div role="region" aria-label={t("tabs.map")} className="relative isolate h-[min(55dvh,28rem)] overflow-hidden rounded-3xl border border-border bg-surface-secondary">
          <div ref={containerRef} className="size-full" />
          {base && point && (
            <MapMarker base={base} lat={point.lat} lng={point.lng}>
              <RoutePin kind="pickup" />
            </MapMarker>
          )}
        </div>
      )}
      <DialogFooter className="sm:items-center">
        <Button variant="ghost" size="sm" onClick={onCancel}>
          {t("common.cancel")}
        </Button>
        <Button size="sm" disabled={!place} onClick={() => place && onPick(place)}>
          {t("load.useThisPlace")}
        </Button>
        {/* Last in a phone's reversed column, so it reads above the buttons; first on the row */}
        <div role="status" className="flex min-h-11 min-w-0 items-center gap-3 sm:order-first sm:mr-auto">
          {status()}
        </div>
      </DialogFooter>
    </div>
  );
}

function StatusLine({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <>
      <span className="flex shrink-0">{icon}</span>
      <span className="text-sm text-foreground">{children}</span>
    </>
  );
}
