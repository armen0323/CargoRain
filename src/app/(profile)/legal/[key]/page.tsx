import { notFound } from "next/navigation";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

// GET /legal/{key} — the three public documents
const LEGAL_KEYS: LegalKey[] = ["terms", "privacy", "about"];

export function generateStaticParams() {
  return LEGAL_KEYS.map((key) => ({ key }));
}

export default async function LegalPage({ params }: PageProps<"/legal/[key]">) {
  const { key } = await params;
  if (!LEGAL_KEYS.includes(key as LegalKey)) notFound();
  return (
    <ScreenPlaceholder
      title={`Legal: ${key}`}
      source="src/app/(profile)/legal/[key].tsx"
      description="Sanitized HTML from legalService.getDocument(key)."
    />
  );
}
