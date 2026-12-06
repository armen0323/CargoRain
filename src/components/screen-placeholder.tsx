import { Construction } from "lucide-react";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { ButtonLink } from "@/components/ui/button";

interface ScreenPlaceholderProps {
  title: string;
  // The load-board screen this route ports, e.g. "src/app/(tabs)/board.tsx"
  source: string;
  description?: string;
  children?: React.ReactNode;
}

// Stand-in for a screen that hasn't been built yet. Each route renders one,
// pointing at the mobile screen it will port.
export function ScreenPlaceholder({ title, source, description, children }: ScreenPlaceholderProps) {
  return (
    <PageContainer className="max-w-(--reading-max-width)">
      <PageHeader title={title} description={description} />
      {children}
      <div className="flex items-start gap-3 rounded-3xl border border-dashed border-border-secondary bg-surface p-4 text-sm text-muted">
        <Construction size={18} className="mt-0.5 shrink-0 text-warning" aria-hidden />
        <p>
          Placeholder — ports <code className="break-all text-foreground">load-board/{source}</code>
        </p>
      </div>
      <div className="flex gap-2">
        <ButtonLink href="/" variant="tertiary" size="sm">
          ← Home
        </ButtonLink>
        <ButtonLink href="/ui-kit" variant="ghost" size="sm">
          UI Kit
        </ButtonLink>
      </div>
    </PageContainer>
  );
}
