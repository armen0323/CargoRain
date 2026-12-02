import { Suspense } from "react";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

// With cacheComponents, request-time params are read inside a Suspense boundary
export default function Page({ params }: PageProps<"/company/[id]">) {
  return (
    <Suspense fallback={<ScreenPlaceholder title="Company profile" source="src/app/(company)/company/[id].tsx" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/company/[id]">["params"] }) {
  const { id } = await params;
  return (
    <ScreenPlaceholder
      title="Company profile"
      source="src/app/(company)/company/[id].tsx"
      description={`Overview, active loads, reviews, payment terms, contacts, block. (id: ${id})`}
    />
  );
}
