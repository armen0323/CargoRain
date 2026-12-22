import type { Metadata } from "next";
import { MapExplorer } from "@/features/map/components/map-explorer";

export const metadata: Metadata = { title: "Map" };

export default function MapPage() {
  return <MapExplorer />;
}
