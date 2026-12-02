import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Board" };

export default function BoardPage() {
  return (
    <ScreenPlaceholder
      title="Board"
      source="src/app/(tabs)/board.tsx"
      description="Open loads (carriers) / free trucks (customers) with saved filters and sort."
    />
  );
}
