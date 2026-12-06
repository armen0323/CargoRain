"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { decodePolyline } from "@/helpers/utils/polyline";
import { cn } from "@/helpers/utils/cn";

interface Point {
  lat: number;
  lng: number;
}

interface RouteSketchProps {
  from?: Point | null;
  to?: Point | null;
  // Shown next to each point (place names)
  fromLabel?: string;
  toLabel?: string;
  // Precision-6 encoded polyline of the truck route (CargoDetails.route.geometry)
  geometry?: string | null;
  className?: string;
  "aria-label"?: string;
}

// Room around the drawing for the labels above and below the points
const PAD_X = 48;
const PAD_TOP = 44;
const PAD_BOTTOM = 44;
const LABEL_MAX = 28;
const shorten = (text?: string) => (text && text.length > LABEL_MAX ? `${text.slice(0, LABEL_MAX - 1)}…` : text);

// The route on a dotted canvas (mobile: components/map/route-map.tsx draws it on
// a native map; the web has no map library yet). The road geometry when the
// server has it, otherwise a dashed straight line between the two points. Each
// point shows as soon as it is picked, with its place name above it. Drawn in
// the box's own pixels, so labels keep their size on any screen.
export function RouteSketch({ from, to, fromLabel, toLabel, geometry, className, ...aria }: RouteSketchProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 640, h: 280 });

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) setSize({ w: Math.round(width), h: Math.round(height) });
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const { w: W, h: H } = size;
  const shape = useMemo(() => {
    const ends = [from, to].filter((p): p is Point => !!p);
    if (!ends.length) return null;
    const road = from && to && geometry ? decodePolyline(geometry) : [];
    const coords: [number, number][] = road.length > 1 ? road : ends.map((p) => [p.lng, p.lat]);
    // Equirectangular projection, longitudes shrunk by cos(latitude)
    const k = Math.cos(((ends.reduce((sum, p) => sum + p.lat, 0) / ends.length) * Math.PI) / 180);
    const xs = coords.map(([lng]) => lng * k);
    const ys = coords.map(([, lat]) => -lat);
    const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const innerW = W - PAD_X * 2;
    const innerH = H - PAD_TOP - PAD_BOTTOM;
    const scale = Math.min(innerW / (maxX - minX || 1), innerH / (maxY - minY || 1));
    const offX = PAD_X + (innerW - (maxX - minX) * scale) / 2;
    const offY = PAD_TOP + (innerH - (maxY - minY) * scale) / 2;
    const project = (p: Point) => [offX + (p.lng * k - minX) * scale, offY + (-p.lat - minY) * scale] as const;
    const points = coords.map(([lng, lat]) => project({ lng, lat }));
    return {
      d: from && to ? points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join("") : null,
      start: from ? project(from) : null,
      end: to ? project(to) : null,
      isRoad: road.length > 1,
    };
  }, [from, to, geometry, W, H]);

  // A label on the side of its point away from the other point (the lower
  // point's goes below), so it doesn't sit on the route; kept inside the box
  const label = (at: readonly [number, number], text: string | undefined, isBelow: boolean) => {
    if (!text) return null;
    const anchor = at[0] < W * 0.25 ? "start" : at[0] > W * 0.75 ? "end" : "middle";
    const x = anchor === "start" ? Math.max(8, at[0] - 12) : anchor === "end" ? Math.min(W - 8, at[0] + 12) : at[0];
    return (
      <text
        x={x}
        y={isBelow ? at[1] + 30 : at[1] - 18}
        textAnchor={anchor}
        fontSize={13}
        fontWeight={600}
        strokeWidth={4}
        strokeLinejoin="round"
        className="fill-foreground stroke-surface-secondary [paint-order:stroke]"
      >
        {shorten(text)}
      </text>
    );
  };

  return (
    <div ref={boxRef} className={cn("overflow-hidden rounded-3xl border border-border bg-surface-secondary", className)}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria["aria-label"] ?? [fromLabel, toLabel].filter(Boolean).join(" → ")} className="block h-full w-full">
        <defs>
          <pattern id="route-dots" width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="1.5" className="fill-border" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#route-dots)" />
        {shape?.d && (
          <>
            <path d={shape.d} fill="none" className="stroke-accent/25" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
            <path
              d={shape.d}
              fill="none"
              className="stroke-accent"
              strokeWidth={4}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={shape.isRoad ? undefined : "2 10"}
            />
          </>
        )}
        {shape?.start && <circle cx={shape.start[0]} cy={shape.start[1]} r={9} className="fill-surface stroke-accent" strokeWidth={4} />}
        {shape?.end && <circle cx={shape.end[0]} cy={shape.end[1]} r={10} className="fill-accent stroke-surface" strokeWidth={3} />}
        {shape?.start && label(shape.start, fromLabel, !!shape.end && shape.start[1] > shape.end[1])}
        {shape?.end && label(shape.end, toLabel, !!shape.start && shape.end[1] >= shape.start[1])}
      </svg>
    </div>
  );
}
