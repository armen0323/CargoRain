"use client";

import { ChevronLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { use } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { Button, ErrorState, Prose, Skeleton } from "@/components/ui";
import useLegalDocument from "@/features/account/hooks/useLegalDocument";
import { useRouter } from "@/i18next/navigation";

const LEGAL_TITLES: Record<LegalKey, string> = {
  terms: "account.termsOfUse",
  privacy: "account.privacyPolicy",
  about: "account.aboutApp",
};

const isLegalKey = (value: unknown): value is LegalKey => typeof value === "string" && value in LEGAL_TITLES;

// Mobile: app/(profile)/legal/[key].tsx. Public, since sign-up links here.
// The key comes from this page's own params, not useParams(): Next keeps a page
// mounted (hidden) after you leave it, and useParams() would then return the
// next route's params, so the page would throw notFound() in the background.
export default function LegalPage({ params }: PageProps<"/[lang]/legal/[key]">) {
  const { key } = use(params);
  if (!isLegalKey(key)) notFound();
  return <LegalDocumentView docKey={key} />;
}

function LegalDocumentView({ docKey }: { docKey: LegalKey }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { data, isPending, isError, refetch, isRefetching } = useLegalDocument(docKey);

  return (
    <PageContainer className="max-w-(--reading-max-width)">
      <div className="flex flex-col gap-2">
        <Button variant="ghost" size="xs" className="-ml-2 w-fit" onClick={() => router.back()}>
          <ChevronLeft size={16} aria-hidden /> {t("common.back")}
        </Button>
        <PageHeader title={t(LEGAL_TITLES[docKey])} />
      </div>
      {isPending ? (
        <div className="flex flex-col gap-3" aria-busy>
          {Array.from({ length: 12 }, (_, i) => (
            <Skeleton key={i} className={i % 4 === 3 ? "h-4 w-1/2" : "h-4 w-full"} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState title={t("account.legalLoadFailed")} onRetry={() => refetch()} isRetrying={isRefetching} />
      ) : data.body.trim() ? (
        <Prose html={data.body} />
      ) : (
        <ErrorState title={t("account.legalEmpty")} />
      )}
    </PageContainer>
  );
}
