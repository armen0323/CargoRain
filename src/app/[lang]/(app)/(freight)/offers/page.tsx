"use client";

import { Inbox, Send } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { Surface, Tabs } from "@/components/ui";
import { OfferCard, SentOfferCard } from "@/features/offers/components/offer-card";
import { OfferList, OfferListSkeleton } from "@/features/offers/components/offer-list";
import { useMadeOffers, useReceivedOffers } from "@/features/offers/hooks/useOffers";
import { LIVE_OFFERS_MS } from "@/helpers/utils/live-polling";
import { useAuthStore } from "@/store/auth.store";
import { usePathname, useRouter } from "@/i18next/navigation";
import { FEATURES } from "@/consts/features";

type View = "received" | "sent";

// Offers other companies made on my loads, with Accept / Decline
function ReceivedOffers() {
  const { t } = useTranslation();
  // The list holds still while a card asks to confirm
  const [isAsking, setIsAsking] = useState(false);
  const query = useReceivedOffers({ every: LIVE_OFFERS_MS, isPaused: isAsking });
  return (
    <OfferList
      query={query}
      renderOffer={(offer) => <OfferCard offer={offer} cargoId={offer.load?.id ?? ""} load={offer.load} onAnsweringChange={setIsAsking} />}
      emptyTitle={t("offers.emptyTitle")}
      emptyDescription={t("offers.emptyDesc")}
    />
  );
}

// Offers my company made on other companies' loads, with Edit / Delete
function MadeOffers() {
  const { t } = useTranslation();
  const [isAsking, setIsAsking] = useState(false);
  const query = useMadeOffers({ every: LIVE_OFFERS_MS, isPaused: isAsking });
  return (
    <OfferList
      query={query}
      renderOffer={(offer) => <SentOfferCard offer={offer} id={offer.load?.id ?? ""} load={offer.load} onDeletingChange={setIsAsking} />}
      emptyTitle={t("offers.emptySentTitle")}
      emptyDescription={t("offers.emptySentDesc")}
    />
  );
}

// Mobile: app/(listings)/offers/index.tsx. Customers get offers, carriers make them, combo companies
// do both (tabs, kept in the URL: ?view=sent); the API answers 403 to the wrong type
export default function OffersPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const companyType = useAuthStore((s) => s.user?.companyType);
  const view: View = useSearchParams().get("view") === "sent" ? "sent" : "received";
  const shown: View = companyType === "carrier" ? "sent" : companyType === "combo" ? view : "received";
  // A combo company's tabs say how many each list holds: the lists' own queries, shared from the cache
  const isCombo = companyType === "combo";
  const hasCounts = FEATURES.boardCounts && isCombo;
  const receivedTotal = useReceivedOffers(undefined, hasCounts).data?.pages[0]?.pagination.total;
  const madeTotal = useMadeOffers(undefined, hasCounts).data?.pages[0]?.pagination.total;
  const tabLabel = (icon: React.ReactNode, label: string, count?: number) => (
    <>
      {icon} {label}
      {hasCounts && count != null && <span className="text-sm font-normal tabular-nums">{count}</span>}
    </>
  );
  return (
    <PageContainer>
      <PageHeader title={t("offers.title")} description={t(`web.offersPage.${shown}Hint`)} />
      {isCombo && (
        <Surface variant="tint" className="flex">
          <Tabs<View>
            aria-label={t("offers.title")}
            items={[
              { value: "received", label: tabLabel(<Inbox size={16} aria-hidden />, t("offers.received"), receivedTotal) },
              { value: "sent", label: tabLabel(<Send size={16} aria-hidden />, t("offers.sentTab"), madeTotal) },
            ]}
            value={view}
            onValueChange={(next) => router.replace(next === "sent" ? `${pathname}?view=sent` : pathname, { scroll: false })}
            fullWidth
            className="md:w-auto"
          />
        </Surface>
      )}
      {/* Until the company's type is known, neither list may be asked for */}
      {!companyType ? <OfferListSkeleton /> : shown === "sent" ? <MadeOffers /> : <ReceivedOffers />}
    </PageContainer>
  );
}
