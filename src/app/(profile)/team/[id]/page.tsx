import { Suspense } from "react";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

// With cacheComponents, request-time params are read inside a Suspense boundary
export default function Page({ params }: PageProps<"/team/[id]">) {
  return (
    <Suspense fallback={<ScreenPlaceholder title="Team member" source="src/app/(profile)/team/[id].tsx" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/team/[id]">["params"] }) {
  const { id } = await params;
  return (
    <ScreenPlaceholder
      title="Team member"
      source="src/app/(profile)/team/[id].tsx"
      description={`Edit role / status, resend invitation, remove. (id: ${id})`}
    />
  );
}
