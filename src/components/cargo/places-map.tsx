"use client";

import { MapPinOff } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/helpers/utils/cn";
import { decodePolyline } from "@/helpers/utils/polyline";
import { fitMap, MapMarker, PinLabel, RoutePin, useMapBase, useMapFrame, useMapRouteLine, type MapGestures, type MapPadding } from "./map-base";

export interface MapPlace {
  id: string;
  lat: number;
  lng: number;
  name: string;
  // How many posts start here
  count: number;
}

export interface MapRoute {
  from: GeoPoint;
  to?: GeoPoint | null;
  fromLabel: string;
  toLabel?: string;
  geometry?: string | null;
}

interface PlacesMapProps {
  places: MapPlace[];
  // The chosen place, and the one pointed at in the list beside the map
  activeId?: string | null;
  hoveredId?: string | null;
  onSelect: (placeId: string) => void;
  // One post's route: its line and two pins, the other places turn into quiet dots
  route?: MapRoute | null;
  gestures: Exclude<MapGestures, "none">;
  // Room the camera keeps free, e.g. for a card over the map's bottom. A constant
  padding?: MapPadding;
  className?: string;
  "aria-label": string;
}

const PADDING: MapPadding = { top: 64, right: 72, bottom: 72, left: 72 };
// Pins closer than this (px) join into one, so their names never overlap
const MERGE_X = 96;
const MERGE_Y = 58;

interface PinGroup {
  places: MapPlace[];
  lat: number;
  lng: number;
  count: number;
}

const toPixels = ({ lat, lng }: GeoPoint, zoom: number) => {
  const size = 512 * 2 ** zoom;
  const sin = Math.sin((lat * Math.PI) / 180);
  return { x: ((lng + 180) / 360) * size, y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size };
};

// The busiest place of a group keeps its position; its neighbours at this zoom join it
const groupPlaces = (places: MapPlace[], zoom: number): PinGroup[] => {
  const groups: PinGroup[] = [];
  for (const place of [...places].sort((a, b) => b.count - a.count)) {
    const p = toPixels(place, zoom);
    const near = groups.find((group) => {
      const g = toPixels(group, zoom);
      return Math.abs(g.x - p.x) < MERGE_X && Math.abs(g.y - p.y) < MERGE_Y;
    });
    if (near) {
      near.places.push(place);
      near.count += place.count;
    } else groups.push({ places: [place], lat: place.lat, lng: place.lng, count: place.count });
  }
  return groups;
};

// Many posts on one map: a numbered pin per place, near ones joined until you zoom in, and
// the chosen post's truck route. Without tiles or WebGL it says so; the list beside it still works
export function PlacesMap({ places, activeId, hoveredId, onSelect, route, gestures, padding = PADDING, className, ...aria }: PlacesMapProps) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const { base, styleVersion, hasFailed } = useMapBase(containerRef, { gestures });
  const [zoom, setZoom] = useState(4);

  useEffect(() => {
    if (!base) return;
    const { map } = base;
    const onZoomEnd = () => setZoom(map.getZoom());
    map.on("zoomend", onZoomEnd);
    return () => {
      map.off("zoomend", onZoomEnd);
    };
  }, [base]);

  const geometry = route?.geometry;
  const line = useMemo<[number, number][]>(() => (geometry ? decodePolyline(geometry) : []), [geometry]);
  const frame = useMemo<[number, number][]>(() => {
    if (!route) return places.map((p) => [p.lng, p.lat]);
    return [route.from, route.to]
      .filter((p): p is GeoPoint => !!p)
      .map((p): [number, number] => [p.lng, p.lat])
      .concat(line);
  }, [route, places, line]);
  useMapRouteLine(base, styleVersion, line);
  useMapFrame(base, frame, padding);

  const groups = useMemo(() => groupPlaces(places, zoom), [places, zoom]);

  if (hasFailed) {
    return (
      <div className={cn("flex flex-col items-center justify-center gap-3 rounded-3xl border border-border bg-surface-secondary p-6 text-center", className)}>
        <MapPinOff size={20} className="text-muted" aria-hidden />
        <p className="text-sm text-muted">{t("web.mapPage.unavailable")}</p>
      </div>
    );
  }

  const open = (group: PinGroup) => {
    if (group.places.length === 1 || !base) return onSelect(group.places[0].id);
    // Places on nearly the same spot can't be told apart by zooming
    if (base.map.getZoom() >= 11.5) return onSelect(group.places[0].id);
    fitMap(
      base,
      group.places.map((p) => [p.lng, p.lat]),
      padding,
      500,
    );
  };

  return (
    <div role="region" aria-label={aria["aria-label"]} className={cn("relative isolate overflow-hidden rounded-3xl border border-border bg-surface-secondary", className)}>
      <div ref={containerRef} className="size-full" />
      {base &&
        groups.map((group) => {
          const [first, ...rest] = group.places;
          const has = (id?: string | null) => !!id && group.places.some((p) => p.id === id);
          // The route's own pin stands there
          if (route && has(activeId)) return null;
          const isOn = has(activeId) || has(hoveredId);
          const label = rest.length ? `${first.name} +${rest.length}` : first.name;
          return (
            <MapMarker key={first.id} base={base} lat={group.lat} lng={group.lng} isRaised={isOn}>
              <button
                type="button"
                onClick={() => open(group)}
                aria-label={`${label}, ${group.count}`}
                aria-pressed={has(activeId)}
                className={cn(
                  "relative flex cursor-pointer items-center justify-center rounded-full border-3 border-background font-bold tabular-nums shadow-popover transition-transform duration-(--duration-fast) outline-none focus-visible:ring-2 focus-visible:ring-focus",
                  route && !isOn ? "size-6 bg-muted text-xs text-background" : cn("bg-accent text-sm text-accent-foreground", rest.length ? "size-11" : "size-9"),
                  isOn && "scale-115",
                )}
              >
                {group.count}
                {(!route || isOn) && <PinLabel>{label}</PinLabel>}
              </button>
            </MapMarker>
          );
        })}
      {base && route && (
        <>
          <MapMarker base={base} lat={route.from.lat} lng={route.from.lng} isRaised>
            <RoutePin kind="pickup" label={route.fromLabel} />
          </MapMarker>
          {route.to && (
            <MapMarker base={base} lat={route.to.lat} lng={route.to.lng} isRaised>
              <RoutePin kind="delivery" label={route.toLabel} />
            </MapMarker>
          )}
        </>
      )}
    </div>
  );
}
