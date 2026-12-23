"use client";

import { useParams } from "next/navigation";
import { useTranslation } from "react-i18next";
import { BoardPostCard, BoardPostRow, useLoadPost } from "@/components/cargo";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { LoadFavoriteButton } from "@/features/board/components/board-favorite-button";
import { MatchingList } from "@/features/matching/components/matching-list";
import { useMatchingLoads } from "@/features/matching/hooks/useMatching";
import { useTruckDetails } from "@/features/truck/hooks/useTruckActions";
import { formatPlaceName } from "@/helpers/utils/cargo-format";
import { useAuthStore } from "@/store/auth.store";

function LoadItem({ cargo, layout }: { cargo: Cargo; layout: "row" | "card" }) {
  const post = useLoadPost(cargo);
  const Post = layout === "row" ? BoardPostRow : BoardPostCard;
  return <Post post={post} trailing={<LoadFavoriteButton cargoId={cargo.id} />} />;
}

// Mobile: app/(listings)/truck/matching/[id].tsx. Loads that fit one of my trucks, opened from its card in My Trucks
export default function MatchingLoadsPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const query = useMatchingLoads(id);
  const { data: truck } = useTruckDetails(id);
  const isCombo = useAuthStore((s) => s.user?.companyType === "combo");
  const to = truck?.destinations.map((place) => formatPlaceName(place)).join(", ") || t("truck.anyDirection");
  return (
    <PageContainer>
      <PageHeader
        title={t("matching.loadsTitle")}
        description={truck && `${formatPlaceName(truck.from)} → ${to}`}
        back={{ href: isCombo ? "/my-shipments?view=trucks" : "/my-shipments", label: t(isCombo ? "tabs.myShipments" : "tabs.myTrucks") }}
      />
      <MatchingList
        query={query}
        renderItem={(cargo, layout) => <LoadItem cargo={cargo} layout={layout} />}
        countKey="matching.loadsFit"
        emptyTitle={t("matching.noLoadsTitle")}
        emptyDescription={t("matching.noLoadsDesc")}
      />
    </PageContainer>
  );
}
