// The business account (the company itself) and its admins manage members.
// NOTE: the API docs still say /company/members is business-account only (admins
// get 403 BUSINESS_ACCOUNT_ONLY) — admins need the backend to allow them too.

export const INVITABLE_ROLES: MemberRole[] = ["dispatcher", "admin"];

export const canManageTeam = (role?: AccountRole) => role === "business" || role === "admin";

// Nobody suspends, removes or re-roles their own member entry
export const canManageMember = (role: AccountRole | undefined, myMemberId: string | undefined, member: TeamMember) => canManageTeam(role) && member.id !== myMemberId;

// Dispatchers can't edit the company profile, subscribe, or delete the account
export const isDispatcher = (role?: AccountRole) => role === "dispatcher";

// Edit, delete and status on one of the company's listings. A dispatcher
// works only in their own space: just what they posted themselves (the API
// answers 403 CARGO_NOT_OWNED / TRUCK_NOT_OWNED / FORBIDDEN otherwise).
// The business account and admins manage all of the company's listings
export const canManageListing = (listing: { isMine?: boolean; postedBy?: { id: string } | null }, role: AccountRole | undefined, myMemberId: string | undefined) =>
  !!listing.isMine && (!isDispatcher(role) || (!!myMemberId && listing.postedBy?.id === myMemberId));

// The company's own account (not a member). Unknown until the profile loads: treated as the business account
export const isBusinessAccount = (role?: AccountRole) => role !== "admin" && role !== "dispatcher";

// Only the company account can delete it, edit the profile, ask for company changes or
// switch email notifications: the API answers members with 403 (requireBusinessAccount)
export const canDeleteAccount = isBusinessAccount;

// Temporary passwords expire 72 hours after the (latest) invitation
const INVITE_TTL_MS = 72 * 60 * 60 * 1000;
export const inviteExpiresAt = (member: TeamMember) => new Date(member.invitedAt).getTime() + INVITE_TTL_MS;
