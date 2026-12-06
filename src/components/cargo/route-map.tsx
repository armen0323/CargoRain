"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { Flag, MapPin } from "lucide-react";
import type { GeoJSONSource, Map as MapLibreMap, Marker as MapLibreMarker } from "maplibre-gl";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { MAP_TILES_URL } from "@/connection/const";
import { useAppTheme } from "@/contexts/app-theme-context";
import { cn } from "@/helpers/utils/cn";
import { decodePolyline } from "@/helpers/utils/polyline";
import { useSettingsStore } from "@/store/settings.store";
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

// Map labels exist in hy, ru and en, the app's own languages (mobile: components/map/index.tsx)
const MAP_LANGUAGES = ["hy", "ru", "en"];
const getMapStyleUrl = (isDark: boolean, locale: string) =>
  MAP_TILES_URL ? `${MAP_TILES_URL}/styles/${isDark ? "dark" : "streets"}.json?lang=${MAP_LANGUAGES.includes(locale) ? locale : "en"}` : null;

// Yerevan; the tiles cover the Caucasus, Turkey, Iran, Russia, Central Asia and nearby
const DEFAULT_CENTER: [number, number] = [44.5126, 40.1772];
const PADDING = { top: 56, right: 56, bottom: 72, left: 56 };

// A theme token as rgb(): MapLibre can't parse the oklch() the theme uses
const resolveColor = (token: string) => {
  const probe = document.createElement("span");
  probe.style.color = `var(${token})`;
  document.body.appendChild(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return color;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return `rgb(${r}, ${g}, ${b})`;
};

// Round pin with the place name under it: pick-up in the accent colour, delivery dark (mobile: map-pin.tsx)
function RoutePin({ kind, label }: { kind: "pickup" | "delivery"; label?: string }) {
  const isPickup = kind === "pickup";
  const Icon = isPickup ? MapPin : Flag;
  return (
    <div className="relative">
      <span
        className={cn(
          "flex size-9 items-center justify-center rounded-full border-3 border-background shadow-popover",
          isPickup ? "bg-accent text-accent-foreground" : "bg-foreground text-background",
        )}
      >
        <Icon size={16} aria-hidden />
      </span>
      {label && (
        <span className="absolute top-full left-1/2 mt-1 max-w-48 -translate-x-1/2 truncate rounded-full bg-surface px-2 py-0.5 text-xs font-medium whitespace-nowrap text-foreground shadow-surface">
          {label}
        </span>
      )}
    </div>
  );
}

// The truck route on a real map (MapLibre with the app's own tiles, as on
// mobile: components/map/route-map.tsx), following the theme and language.
// Each pin shows as soon as its place is picked; the camera frames what there
// is. Without a tiles URL (or WebGL) it falls back to the RouteSketch drawing.
export function RouteMap({ from, to, fromLabel, toLabel, geometry, isStatic, className, ...aria }: RouteMapProps) {
  const { t } = useTranslation();
  const { isDark, currentTheme } = useAppTheme();
  const locale = useSettingsStore((s) => s.locale);
  const styleUrl = getMapStyleUrl(isDark, locale);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const libRef = useRef<typeof import("maplibre-gl") | null>(null);
  const markersRef = useRef<{ pickup?: MapLibreMarker; delivery?: MapLibreMarker }>({});
  const styleUrlRef = useRef(styleUrl);
  // Bumped on every (re)loaded style, which drops the route layers
  const [styleVersion, setStyleVersion] = useState(0);
  // The DOM nodes the pins render into (MapLibre positions them)
  const [pins, setPins] = useState<{ pickup: HTMLDivElement; delivery: HTMLDivElement } | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  const line = useMemo<[number, number][]>(() => (geometry && from && to ? decodePolyline(geometry) : []), [geometry, from, to]);

  // Create the map once; maplibre-gl is loaded only on pages that show one
  useEffect(() => {
    const container = containerRef.current;
    if (!styleUrlRef.current || !container) return;
    let isCancelled = false;
    let map: MapLibreMap | undefined;
    import("maplibre-gl")
      .then((lib) => {
        if (isCancelled) return;
        libRef.current = lib;
        // Served from public/ (scripts/copy-maplibre-worker.mjs): the bundler moves the library away from it
        lib.setWorkerUrl(new URL(`/vendor/maplibre-gl-worker.mjs?v=${lib.getVersion()}`, window.location.origin).href);
        map = new lib.Map({
          container,
          style: styleUrlRef.current!,
          center: DEFAULT_CENTER,
          zoom: 4,
          interactive: !isStatic,
          // Page scrolling isn't hijacked: zoom with Ctrl/⌘ + scroll, pan with two fingers
          cooperativeGestures: !isStatic,
          dragRotate: false,
          pitchWithRotate: false,
          attributionControl: { compact: true },
          locale: {
            "CooperativeGesturesHandler.WindowsHelpText": t("web.map.ctrlScroll"),
            "CooperativeGesturesHandler.MacHelpText": t("web.map.cmdScroll"),
            "CooperativeGesturesHandler.MobileHelpText": t("web.map.twoFingers"),
            "NavigationControl.ZoomIn": t("web.map.zoomIn"),
            "NavigationControl.ZoomOut": t("web.map.zoomOut"),
            "AttributionControl.ToggleAttribution": t("web.map.attribution"),
          },
        });
        if (!isStatic) map.addControl(new lib.NavigationControl({ showCompass: false }), "top-right");
        map.touchZoomRotate.disableRotation();
        map.on("style.load", () => setStyleVersion((v) => v + 1));
        // The credits start folded into their (i) button, so they don't cover a pin
        map.once("load", () => {
          const credits = container.querySelector(".maplibregl-ctrl-attrib");
          credits?.removeAttribute("open");
          credits?.classList.remove("maplibregl-compact-show");
        });
        mapRef.current = map;
        setPins({ pickup: document.createElement("div"), delivery: document.createElement("div") });
      })
      .catch(() => !isCancelled && setHasFailed(true));
    return () => {
      isCancelled = true;
      map?.remove();
      mapRef.current = null;
      markersRef.current = {};
    };
  }, [isStatic, t]);

  // Light/dark and the label language switch the style
  useEffect(() => {
    if (!styleUrl || styleUrl === styleUrlRef.current) return;
    styleUrlRef.current = styleUrl;
    mapRef.current?.setStyle(styleUrl);
  }, [styleUrl]);

  // The route line, in the theme's accent with a casing in its background
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleVersion) return;
    // After the theme provider has applied the new theme's colours
    const timer = setTimeout(() => {
      const accent = resolveColor("--color-accent");
      const casing = resolveColor("--color-background");
      const data: GeoJSON.Feature<GeoJSON.LineString> = { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: line } };
      const source = map.getSource("route") as GeoJSONSource | undefined;
      if (source) {
        source.setData(data);
        map.setPaintProperty("route-casing", "line-color", casing);
        map.setPaintProperty("route-line", "line-color", accent);
        return;
      }
      map.addSource("route", { type: "geojson", data });
      const layout = { "line-cap": "round", "line-join": "round" } as const;
      map.addLayer({ id: "route-casing", type: "line", source: "route", layout, paint: { "line-color": casing, "line-width": 8 } });
      map.addLayer({ id: "route-line", type: "line", source: "route", layout, paint: { "line-color": accent, "line-width": 5 } });
    });
    return () => clearTimeout(timer);
  }, [styleVersion, line, currentTheme]);

  // Pins
  useEffect(() => {
    const map = mapRef.current;
    const lib = libRef.current;
    if (!map || !lib || !pins) return;
    const sync = (kind: "pickup" | "delivery", point?: Point | null) => {
      const marker = markersRef.current[kind];
      if (!point) {
        marker?.remove();
        markersRef.current[kind] = undefined;
      } else if (marker) marker.setLngLat([point.lng, point.lat]);
      else markersRef.current[kind] = new lib.Marker({ element: pins[kind], anchor: "center" }).setLngLat([point.lng, point.lat]).addTo(map);
    };
    sync("pickup", from);
    sync("delivery", to);
  }, [pins, from, to]);

  // Frame the pins and the route
  useEffect(() => {
    const map = mapRef.current;
    const lib = libRef.current;
    if (!map || !lib) return;
    const points = [from, to].filter((p): p is Point => !!p).map((p): [number, number] => [p.lng, p.lat]);
    const frame = [...points, ...line];
    if (!frame.length) map.jumpTo({ center: DEFAULT_CENTER, zoom: 4 });
    else if (frame.length === 1) map.easeTo({ center: frame[0], zoom: 9, duration: 400 });
    else {
      const bounds = frame.reduce((b, p) => b.extend(p), new lib.LngLatBounds(frame[0], frame[0]));
      map.fitBounds(bounds, { padding: PADDING, maxZoom: 12, duration: 400 });
    }
  }, [pins, from, to, line]);

  if (!styleUrl || hasFailed) {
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
      {pins && createPortal(<RoutePin kind="pickup" label={fromLabel} />, pins.pickup)}
      {pins && createPortal(<RoutePin kind="delivery" label={toLabel} />, pins.delivery)}
    </div>
  );
}
