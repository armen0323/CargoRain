// The business account (the company itself) and its admins manage members.
// NOTE: the API docs still say /company/members is business-account only (admins
// get 403 BUSINESS_ACCOUNT_ONLY) — admins need the backend to allow them too.

export const INVITABLE_ROLES: MemberRole[] = ["dispatcher", "admin"];

export const canManageTeam = (role?: AccountRole) =>
  role === "business" || role === "admin";

// Nobody suspends, removes or re-roles their own member entry
export const canManageMember = (
  role: AccountRole | undefined,
  myMemberId: string | undefined,
  member: TeamMember,
) => canManageTeam(role) && member.id !== myMemberId;

// Dispatchers can't edit the company profile, subscribe, or delete the account
export const isDispatcher = (role?: AccountRole) => role === "dispatcher";

// Only the company account can delete it; admins and dispatchers get a 403
export const canDeleteAccount = (role?: AccountRole) =>
  role !== "admin" && role !== "dispatcher";

// Temporary passwords expire 72 hours after the (latest) invitation
const INVITE_TTL_MS = 72 * 60 * 60 * 1000;
export const inviteExpiresAt = (member: TeamMember) =>
  new Date(member.invitedAt).getTime() + INVITE_TTL_MS;
