"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { Flag, MapPin } from "lucide-react";
import type { GeoJSONSource, Map as MapLibreMap } from "maplibre-gl";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { MAP_TILES_URL } from "@/connection/const";
import { useAppTheme } from "@/contexts/app-theme-context";
import { cn } from "@/helpers/utils/cn";
import { useSettingsStore } from "@/store/settings.store";

// What every map on the site shares (RouteMap, PlacesMap, MapPickerDialog): MapLibre with the
// app's own tiles, following the theme and the language, pins drawn by React, the route line

// Yerevan; the tiles cover the Caucasus, Turkey, Iran, Russia, Central Asia and nearby
export const DEFAULT_MAP_CENTER: [number, number] = [44.5126, 40.1772];

// Map labels exist in hy, ru and en, the app's own languages (mobile: components/map/index.tsx)
const MAP_LANGUAGES = ["hy", "ru", "en"];
const getMapStyleUrl = (isDark: boolean, locale: string) =>
  MAP_TILES_URL ? `${MAP_TILES_URL}/styles/${isDark ? "dark" : "streets"}.json?lang=${MAP_LANGUAGES.includes(locale) ? locale : "en"}` : null;

export interface MapBase {
  map: MapLibreMap;
  lib: typeof import("maplibre-gl");
}

// cooperative: page scrolling isn't hijacked (Ctrl/⌘ + scroll zooms, two fingers pan);
// free: the map has the screen or a dialog to itself; none: a still preview
export type MapGestures = "cooperative" | "free" | "none";

interface MapOptions {
  gestures: MapGestures;
  center?: [number, number];
  zoom?: number;
}

// Creates the map once in `containerRef`; maplibre-gl is loaded only on pages that show one.
// `hasFailed`: no tiles URL or no WebGL, so the caller shows something else
export function useMapBase(containerRef: RefObject<HTMLDivElement | null>, { gestures, center = DEFAULT_MAP_CENTER, zoom = 4 }: MapOptions) {
  const { t } = useTranslation();
  const { isDark } = useAppTheme();
  const locale = useSettingsStore((s) => s.locale);
  const styleUrl = getMapStyleUrl(isDark, locale);
  const styleUrlRef = useRef(styleUrl);
  const startRef = useRef({ center, zoom });
  const [base, setBase] = useState<MapBase | null>(null);
  // Bumped on every (re)loaded style, which drops the route layers
  const [styleVersion, setStyleVersion] = useState(0);
  const [hasFailed, setHasFailed] = useState(false);
  const isStatic = gestures === "none";

  useEffect(() => {
    const container = containerRef.current;
    if (!styleUrlRef.current || !container) return;
    let isCancelled = false;
    let map: MapLibreMap | undefined;
    import("maplibre-gl")
      .then((lib) => {
        if (isCancelled) return;
        // Served from public/ (scripts/copy-maplibre-worker.mjs): the bundler moves the library away from it
        lib.setWorkerUrl(new URL(`/vendor/maplibre-gl-worker.mjs?v=${lib.getVersion()}`, window.location.origin).href);
        map = new lib.Map({
          container,
          style: styleUrlRef.current!,
          ...startRef.current,
          interactive: !isStatic,
          cooperativeGestures: false,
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
        setBase({ map, lib });
      })
      .catch(() => !isCancelled && setHasFailed(true));
    return () => {
      isCancelled = true;
      map?.remove();
      setBase(null);
    };
  }, [containerRef, isStatic, t]);

  useEffect(() => {
    if (!base) return;
    if (gestures === "cooperative") base.map.cooperativeGestures.enable();
    else base.map.cooperativeGestures.disable();
  }, [base, gestures]);

  // Light/dark and the label language switch the style
  useEffect(() => {
    if (!styleUrl || styleUrl === styleUrlRef.current) return;
    styleUrlRef.current = styleUrl;
    base?.map.setStyle(styleUrl);
  }, [base, styleUrl]);

  return { base, styleVersion, hasFailed: hasFailed || !styleUrl };
}

// A pin drawn by React; MapLibre keeps it on its place
export function MapMarker({ base, lat, lng, isRaised, children }: { base: MapBase; lat: number; lng: number; isRaised?: boolean; children: ReactNode }) {
  const [element] = useState(() => document.createElement("div"));
  useEffect(() => {
    const marker = new base.lib.Marker({ element, anchor: "center" }).setLngLat([lng, lat]).addTo(base.map);
    return () => {
      marker.remove();
    };
  }, [base, element, lat, lng]);
  // Above its neighbours while it is pointed at
  useEffect(() => {
    element.classList.toggle("z-1", !!isRaised);
  }, [element, isRaised]);
  return createPortal(children, element);
}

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

// The route line, in the theme's accent with a casing in its background
export function useMapRouteLine(base: MapBase | null, styleVersion: number, line: [number, number][]) {
  const { currentTheme } = useAppTheme();
  useEffect(() => {
    if (!base || !styleVersion) return;
    const { map } = base;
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
  }, [base, styleVersion, line, currentTheme]);
}

export interface MapPadding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

// Moves the camera so every point is in sight
export const fitMap = ({ map, lib }: MapBase, points: [number, number][], padding: MapPadding, duration: number) => {
  if (!points.length) map.jumpTo({ center: DEFAULT_MAP_CENTER, zoom: 4 });
  else if (points.length === 1) map.easeTo({ center: points[0], zoom: 9, duration });
  else {
    const bounds = points.reduce((b, p) => b.extend(p), new lib.LngLatBounds(points[0], points[0]));
    map.fitBounds(bounds, { padding, maxZoom: 12, duration });
  }
};

// Frames the points when they change (memoize `points` and `padding`), and again when the box
// changes (a turned phone, a resized window) unless the person has moved the map themselves
export function useMapFrame(base: MapBase | null, points: [number, number][], padding: MapPadding) {
  useEffect(() => {
    if (!base) return;
    const { map } = base;
    fitMap(base, points, padding, 400);
    let isMoved = false;
    const onMoveStart = (event: { originalEvent?: unknown }) => {
      if (event.originalEvent) isMoved = true;
    };
    const onResize = () => {
      if (!isMoved) fitMap(base, points, padding, 0);
    };
    map.on("movestart", onMoveStart);
    map.on("resize", onResize);
    return () => {
      map.off("movestart", onMoveStart);
      map.off("resize", onResize);
    };
  }, [base, points, padding]);
}

// The place name under a pin
export function PinLabel({ children }: { children: ReactNode }) {
  return (
    <span className="pointer-events-none absolute top-full left-1/2 mt-1 max-w-48 -translate-x-1/2 truncate rounded-full bg-surface px-2 py-0.5 text-xs font-medium whitespace-nowrap text-foreground shadow-surface">
      {children}
    </span>
  );
}

// Round pin with the place name under it: pick-up in the accent colour, delivery dark (mobile: map-pin.tsx)
export function RoutePin({ kind, label }: { kind: "pickup" | "delivery"; label?: string }) {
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
      {label && <PinLabel>{label}</PinLabel>}
    </div>
  );
}
