"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { boardPostShell, PostedAge } from "@/components/cargo";
import { Avatar, Button, ButtonLink, ConfirmDialog, toneFromText } from "@/components/ui";
import { useAnswerOffer, useDeleteOffer } from "@/features/offers/hooks/useOffers";
import { getCompanyHref } from "@/helpers/utils/cargo-format";
import { cn } from "@/helpers/utils/cn";
import { OfferDetails, OfferLoadRow, OfferStatusChip } from "./offer-parts";
import Link from "@/i18next/navigation";

// Tells the list while a confirmation is open, so it holds still; also when the card goes away
const useReportOpen = (isOpen: boolean, onChange?: (isOpen: boolean) => void) => {
  useEffect(() => {
    if (!isOpen || !onChange) return;
    onChange(true);
    return () => onChange(false);
  }, [isOpen, onChange]);
};

interface OfferShellProps {
  offer: MyOffer;
  // In a list of offers on different loads: which one this is about (null: it is gone)
  load?: OfferLoad | null;
  heading: ReactNode;
  actions: ReactNode;
  className?: string;
}

function OfferShell({ offer, load, heading, actions, className }: OfferShellProps) {
  return (
    <article className={cn(boardPostShell, "flex min-w-0 flex-col gap-4 p-4 sm:p-5", className)}>
      {load !== undefined && <OfferLoadRow load={load} />}
      <div className="flex items-center justify-between gap-3">
        {heading}
        <PostedAge iso={offer.createdAt} className="shrink-0 text-xs text-muted" />
      </div>
      <OfferDetails offer={offer} />
      <div className="mt-auto">{offer.status === "pending" ? <div className="grid grid-cols-2 gap-3 pt-1">{actions}</div> : <OfferStatusChip status={offer.status} />}</div>
    </article>
  );
}

// The other company, linked to its profile: reviews and contacts before answering
function CompanyName({ name, href }: { name: string; href?: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <Avatar name={name} size="sm" tone={toneFromText(name)} />
      {href ? (
        <Link href={href} className="min-w-0 text-base font-semibold wrap-break-word text-foreground hover:text-accent-strong hover:underline">
          {name}
        </Link>
      ) : (
        <span className="min-w-0 text-base font-semibold wrap-break-word text-foreground">{name}</span>
      )}
    </div>
  );
}

interface OfferCardProps {
  offer: Offer;
  cargoId: string;
  load?: OfferLoad | null;
  // The confirmation opened or closed; pass a stable function
  onAnsweringChange: (isAnswering: boolean) => void;
}

// An offer on one of my loads: who offers, what they offer, and Accept / Decline
// (each confirmed first), or the answer once it's given
export function OfferCard({ offer, cargoId, load, onAnsweringChange }: OfferCardProps) {
  const { t } = useTranslation();
  const { mutate: answerOffer, isPending } = useAnswerOffer(cargoId);
  const [answer, setAnswer] = useState<OfferAnswer | null>(null);
  useReportOpen(answer != null, onAnsweringChange);
  const isAccepting = answer === "accepted";
  const companyName = offer.company.companyName ?? "—";
  // A load that is gone can't be answered for
  const canAnswer = load !== null;
  return (
    <>
      <OfferShell
        offer={offer}
        load={load}
        heading={<CompanyName name={companyName} href={`/company/${encodeURIComponent(offer.company.id)}`} />}
        actions={
          canAnswer && (
            <>
              <Button variant="danger-soft" disabled={isPending} onClick={() => setAnswer("declined")}>
                {t("offers.decline")}
              </Button>
              <Button disabled={isPending} onClick={() => setAnswer("accepted")}>
                {t("offers.accept")}
              </Button>
            </>
          )
        }
      />
      <ConfirmDialog
        isOpen={answer != null}
        onOpenChange={(open) => !open && setAnswer(null)}
        title={t(isAccepting ? "offers.acceptTitle" : "offers.declineTitle")}
        description={t(isAccepting ? "offers.acceptDesc" : "offers.declineDesc", { company: companyName })}
        confirmLabel={t(isAccepting ? "offers.accept" : "offers.decline")}
        isDestructive={!isAccepting}
        isPending={isPending}
        onConfirm={() => answer && answerOffer({ offerId: offer.id, status: answer }, { onSuccess: () => setAnswer(null) })}
      />
    </>
  );
}

interface SentOfferCardProps {
  offer: MyOffer;
  // The load's id
  id: string;
  load?: OfferLoad | null;
  onDeletingChange?: (isDeleting: boolean) => void;
  className?: string;
}

// The offer my company sent on a load, with Edit and Delete until the owner answers it
export function SentOfferCard({ offer, id, load, onDeletingChange, className }: SentOfferCardProps) {
  const { t } = useTranslation();
  const { mutate: deleteOffer, isPending } = useDeleteOffer(id);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  useReportOpen(isDeleteOpen, onDeletingChange);
  const poster = load?.company;
  return (
    <>
      <OfferShell
        offer={offer}
        load={load}
        className={className}
        heading={
          poster ? (
            <CompanyName name={poster.companyName || t("load.viewCompany")} href={getCompanyHref(poster, id)} />
          ) : (
            <h2 className="text-lg font-semibold text-foreground">{t("offers.yourOffer")}</h2>
          )
        }
        actions={
          load !== null && (
            <>
              <Button variant="danger-soft" disabled={isPending} onClick={() => setIsDeleteOpen(true)}>
                <Trash2 size={16} aria-hidden /> {t("common.delete")}
              </Button>
              <ButtonLink variant="secondary" href={`/offers/make?id=${encodeURIComponent(id)}`}>
                <Pencil size={16} aria-hidden /> {t("common.edit")}
              </ButtonLink>
            </>
          )
        }
      />
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title={t("offers.deleteTitle")}
        description={t("offers.deleteDesc")}
        confirmLabel={t("common.delete")}
        isDestructive
        isPending={isPending}
        onConfirm={() => deleteOffer(undefined, { onSuccess: () => setIsDeleteOpen(false) })}
      />
    </>
  );
}
