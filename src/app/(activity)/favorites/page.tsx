import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Favorite loads" };

export default function FavoritesPage() {
  return (
    <ScreenPlaceholder
      title="Favorite loads"
      source="src/app/(activity)/favorites.tsx"
    />
  );
}
