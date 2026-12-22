// GET /analytics/board — a company's own Board statistics.
// The first release has no deal flow (no carrier attach, status moves or
// cancels), so nothing about coverage is returned; those fields come back
// with the same names once it ships. Nested objects are typed optional so
// the screen guards every one: a missing field degrades one card only.

interface BoardAnalyticsParams {
  from: string; // YYYY-MM-DD, UTC
  to: string;
  memberId?: string; // one person; ignored for a dispatcher
}

interface AnalyticsRange {
  from: string;
  to: string;
}

// A count for the period and the same count for the period right before
interface AnalyticsCount {
  count: number;
  previousCount: number;
  change: number;
  changePercent: number | null; // null when the period before had none
}

interface AnalyticsShare {
  key: string;
  count: number;
  percent: number | null;
}

// Loads and trucks have the same shape
interface AnalyticsSide {
  posted?: AnalyticsCount;
  deleted?: AnalyticsCount;
  // Times other companies shared these listings (our own shares are in team)
  shares?: AnalyticsCount;
  activeNow?: number;
  // Always onBoard, frozen, deleted, in that order, zeros included
  outcomes?: AnalyticsShare[];
  truckTypes?: AnalyticsShare[]; // key: an API truck type, e.g. "Van"
  // Every UTC day of the range, zeros included
  byDay?: { date: string; posted: number; deleted: number }[];
}

// business = the company account, admin = our support team posting for the
// company, removed = all removed members in one row
type AnalyticsActorKind = "business" | "member" | "admin" | "removed";

interface AnalyticsPlace {
  id: string; // country code, or a GeoPlace id at city level
  name: string;
}

interface AnalyticsLane {
  from: AnalyticsPlace;
  to: AnalyticsPlace | null; // null: a truck offered in any direction
  loadsPosted: number;
  trucksPosted: number;
  // Empty when the answer is narrowed to one person
  byMember?: {
    memberId: string | null;
    kind: AnalyticsActorKind;
    name: string;
    posted: number;
  }[];
}

interface AnalyticsTeamRow {
  kind: AnalyticsActorKind;
  id: string | null;
  name: string;
  role: MemberRole | null;
  status: "invited" | "active" | "disabled" | null;
  loadsPosted: number;
  trucksPosted: number;
  deleted: number;
  edited: number;
  contacts: number;
  // Times this person shared anything, our own listings included
  shares: number;
  lastActiveAt: string | null;
}

interface BoardAnalytics {
  range?: AnalyticsRange;
  previousRange?: AnalyticsRange;
  company?: { id: string; companyType: CompanyType };
  scope?: { memberId: string | null };
  now?: { activeLoads?: number; activeTrucks?: number };
  loads?: AnalyticsSide;
  trucks?: AnalyticsSide;
  // Times other companies shared our company page; never narrowed to a person
  profileShares?: AnalyticsCount;
  lanes?: { country?: AnalyticsLane[]; city?: AnalyticsLane[] };
  team?: AnalyticsTeamRow[] | null; // null for a dispatcher
}
