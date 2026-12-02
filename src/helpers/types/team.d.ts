// Company members: admins and dispatchers who act inside a company's account
// (`/company/members`). Only the business account itself manages them.

// Who is signed in: the company itself, or one of its members
type AccountRole = "business" | MemberRole;
type MemberRole = "admin" | "dispatcher";
// invited = hasn't replaced the temporary password yet; disabled = suspended by the company
type MemberStatus = "invited" | "active" | "disabled";

interface TeamMember {
  id: string;
  companyId: string;
  role: MemberRole;
  email: string;
  fullName: string;
  phoneNumber: string;
  status: MemberStatus;
  invitedAt: string; // ISO datetime; a resend sets it again (temporary password valid 72h from here)
  acceptedAt?: string | null;
  lastActiveAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface InviteMemberPayload {
  fullName: string;
  email: string;
  phoneNumber: string; // digits with an optional leading +
  role: MemberRole;
}

// PATCH /company/members/:id — send only what changes. Status can't be set on an invited member.
interface UpdateMemberPayload {
  fullName?: string;
  phoneNumber?: string;
  role?: MemberRole;
  status?: Exclude<MemberStatus, "invited">;
}

// POST /auth/accept-invitation — the token comes from the login answer
interface AcceptInvitationPayload {
  invitationToken: string;
  password: string;
  confirmPassword: string;
}
