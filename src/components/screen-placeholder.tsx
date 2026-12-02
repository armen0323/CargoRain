import Link from "next/link";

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
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-6 py-10">
      <h1 className="text-2xl font-semibold">{title}</h1>
      {description ? <p className="text-muted">{description}</p> : null}
      {children}
      <p className="rounded-md border border-dashed border-border bg-surface p-4 text-sm text-muted">
        Placeholder — ports <code className="text-foreground">load-board/{source}</code>
      </p>
      <Link href="/" className="text-sm text-link hover:underline">
        ← Home
      </Link>
    </main>
  );
}
