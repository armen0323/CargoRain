import { TabBar } from "@/components/tab-bar";

// Mirrors load-board's (tabs)/_layout.tsx: Board / My Shipments / Account / More
export default function TabsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TabBar />
      {children}
    </>
  );
}
