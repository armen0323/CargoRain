import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

// The way the user came to the page they are on, so that Back on a detail page returns to where it
// was opened from: Board → load → company → another load. Kept for the tab: a reload doesn't lose it

// Sections of the app: opening one starts the trail over
const SECTION_LABELS: Record<string, string> = {
  "/board": "tabs.board",
  "/my-shipments": "tabs.myShipments",
  "/offers": "offers.title",
  "/analytics": "analytics.title",
  "/favorites": "tabs.favorites",
  "/map": "tabs.map",
  "/notifications": "tabs.notifications",
  "/forum": "forum.title",
  "/search-company": "tabs.searchCompany",
  "/favorite-companies": "tabs.favoriteCompanies",
  "/blocked-companies": "tabs.blockedCompanies",
  "/account": "tabs.account",
};

const DETAIL_LABELS: [pattern: RegExp, label: string][] = [
  [/^\/freight\/matching\/[^/]+$/, "matching.trucksTitle"],
  [/^\/truck\/matching\/[^/]+$/, "matching.loadsTitle"],
  // Forms are not places to go back to
  [/^\/(freight|truck)\/(add|edit)-|^\/freight\/pick-location$|^\/forum\/new$|^\/offers\/make$/, ""],
  [/^\/freight\/[^/]+$/, "load.loadDetails"],
  [/^\/truck\/[^/]+$/, "truck.truckDetails"],
  [/^\/company\/loads$/, "company.activeLoads"],
  [/^\/company\/trucks$/, "company.activeTrucks"],
  [/^\/company\/reviews$/, "company.reviews"],
  [/^\/company\/[^/]+$/, "company.title"],
  [/^\/offers\/[^/]+$/, "offers.title"],
  [/^\/forum\/[^/]+$/, "forum.post"],
];

export const getTrailLabel = (path: string): string | undefined => SECTION_LABELS[path] ?? (DETAIL_LABELS.find(([pattern]) => pattern.test(path))?.[1] || undefined);

const MAX_STEPS = 30;

export const getPath = (href: string) => href.split("?")[0];

// The trail once `href` is open. Safe to repeat for the page already at its end
export const stepTo = (trail: string[], href: string): string[] => {
  const path = getPath(href);
  if (path in SECTION_LABELS) return [href];
  if (!getTrailLabel(path)) return trail;
  // The same page (another tab of it, other filters), or the one before it: Back
  if (trail.length && getPath(trail[trail.length - 1]) === path) return [...trail.slice(0, -1), href];
  if (trail.length > 1 && getPath(trail[trail.length - 2]) === path) return [...trail.slice(0, -2), href];
  return [...trail, href].slice(-MAX_STEPS);
};

interface TrailState {
  trail: string[]; // paths with their query, without the language
  visit: (href: string) => void;
}

const noopStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };

export const useTrailStore = create<TrailState>()(
  persist((set) => ({ trail: [], visit: (href) => set((s) => ({ trail: stepTo(s.trail, href) })) }), {
    name: "trail",
    storage: createJSONStorage(() => (typeof window === "undefined" ? noopStorage : window.sessionStorage)),
    partialize: (s) => ({ trail: s.trail }),
  }),
);
