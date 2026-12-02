import { AppShell } from "@/components/layout/app-shell";

// Mirrors load-board's (tabs)/_layout.tsx: Board / My Shipments / Account / More.
// Bottom tab bar on small screens, sidebar on desktop.
export default function TabsLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
