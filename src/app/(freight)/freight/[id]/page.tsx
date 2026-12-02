import { Suspense } from "react";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

// With cacheComponents, request-time params are read inside a Suspense boundary
export default function Page({ params }: PageProps<"/freight/[id]">) {
  return (
    <Suspense fallback={<ScreenPlaceholder title="Load details" source="src/app/(freight)/freight/[id].tsx" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/freight/[id]">["params"] }) {
  const { id } = await params;
  return (
    <ScreenPlaceholder
      title="Load details"
      source="src/app/(freight)/freight/[id].tsx"
      description={`Route map, load fields, posting company and contacts. (id: ${id})`}
    />
  );
}
