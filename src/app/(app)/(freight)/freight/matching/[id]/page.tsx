"use client";

import { useParams } from "next/navigation";
import { useTranslation } from "react-i18next";
import { BoardPostCard, BoardPostRow, useTruckPost } from "@/components/cargo";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { TruckBoardFavoriteButton } from "@/features/board/components/board-favorite-button";
import { useCargoDetails } from "@/features/freight/hooks/useCargoDetails";
import { MatchingList } from "@/features/matching/components/matching-list";
import { useMatchingTrucks } from "@/features/matching/hooks/useMatching";
import { formatPlaceName } from "@/helpers/utils/cargo-format";

function TruckItem({ truck, layout }: { truck: Truck; layout: "row" | "card" }) {
  const post = useTruckPost(truck);
  const Post = layout === "row" ? BoardPostRow : BoardPostCard;
  return <Post post={post} trailing={<TruckBoardFavoriteButton truckId={truck.id} />} />;
}

// Mobile: app/(listings)/freight/matching/[id].tsx. Trucks that fit one of my loads, opened from its card in My Shipments
export default function MatchingTrucksPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const query = useMatchingTrucks(id);
  const { data: cargo } = useCargoDetails(id);
  return (
    <PageContainer>
      <PageHeader
        title={t("matching.trucksTitle")}
        description={cargo && `${formatPlaceName(cargo.pickUp)} → ${formatPlaceName(cargo.delivery)}`}
        back={{ href: "/my-shipments", label: t("tabs.myShipments") }}
      />
      <MatchingList
        query={query}
        renderItem={(truck, layout) => <TruckItem truck={truck} layout={layout} />}
        countKey="matching.trucksFit"
        emptyTitle={t("matching.noTrucksTitle")}
        emptyDescription={t("matching.noTrucksDesc")}
      />
    </PageContainer>
  );
}
