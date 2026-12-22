"use client";

import { useMemo, useRef } from "react";
import { cn } from "@/helpers/utils/cn";
import { decodePolyline } from "@/helpers/utils/polyline";
import { MapMarker, RoutePin, useMapBase, useMapFrame, useMapRouteLine } from "./map-base";
import { RouteSketch } from "./route-sketch";

interface Point {
  lat: number;
  lng: number;
}

interface RouteMapProps {
  from?: Point | null;
  to?: Point | null;
  // Place names shown under the pins
  fromLabel?: string;
  toLabel?: string;
  // Precision-6 encoded polyline of the truck route; without it only the pins show
  geometry?: string | null;
  // A preview that can't be panned or zoomed (inside a form)
  isStatic?: boolean;
  className?: string;
  "aria-label"?: string;
}

const PADDING = { top: 56, right: 56, bottom: 72, left: 56 };

// The truck route on a real map (MapLibre with the app's own tiles, as on
// mobile: components/map/route-map.tsx), following the theme and language.
// Each pin shows as soon as its place is picked; the camera frames what there
// is. Without a tiles URL (or WebGL) it falls back to the RouteSketch drawing.
export function RouteMap({ from, to, fromLabel, toLabel, geometry, isStatic, className, ...aria }: RouteMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { base, styleVersion, hasFailed } = useMapBase(containerRef, { gestures: isStatic ? "none" : "cooperative" });

  const line = useMemo<[number, number][]>(() => (geometry && from && to ? decodePolyline(geometry) : []), [geometry, from, to]);
  const frame = useMemo(() => [...[from, to].filter((p): p is Point => !!p).map((p): [number, number] => [p.lng, p.lat]), ...line], [from, to, line]);
  useMapRouteLine(base, styleVersion, line);
  useMapFrame(base, frame, PADDING);

  if (hasFailed) {
    return <RouteSketch from={from} to={to} fromLabel={fromLabel} toLabel={toLabel} geometry={geometry} className={className} aria-label={aria["aria-label"]} />;
  }

  return (
    <div
      role={isStatic ? "img" : "region"}
      aria-label={aria["aria-label"] ?? [fromLabel, toLabel].filter(Boolean).join(" → ")}
      className={cn("relative isolate overflow-hidden rounded-3xl border border-border bg-surface-secondary", className)}
    >
      {/* maplibre makes its container position: relative, so it fills the box by size */}
      <div ref={containerRef} className="size-full" />
      {base && from && (
        <MapMarker base={base} lat={from.lat} lng={from.lng}>
          <RoutePin kind="pickup" label={fromLabel} />
        </MapMarker>
      )}
      {base && to && (
        <MapMarker base={base} lat={to.lat} lng={to.lng}>
          <RoutePin kind="delivery" label={toLabel} />
        </MapMarker>
      )}
    </div>
  );
}
