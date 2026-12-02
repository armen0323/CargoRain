import type { Metadata } from "next";
import { UiKitShowcase } from "./showcase";

export const metadata: Metadata = { title: "UI Kit" };

// Living reference for the CargoRain web design system
export default function UiKitPage() {
  return <UiKitShowcase />;
}
