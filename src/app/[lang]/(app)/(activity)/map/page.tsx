import type { Metadata } from "next";
import { MapExplorer } from "@/features/map/components/map-explorer";
import { FEATURES } from "@/consts/features";
import { MapOnly } from "@/features/map/components/map-only";

export const metadata: Metadata = { title: "Map" };

export default function MapPage() {
  return FEATURES.mapPosts ? <MapExplorer /> : <MapOnly />;
}
