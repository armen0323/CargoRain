import { api } from "../connection/api";
import { toApiError } from "../connection/api-error";
import { EndpointsEnum } from "../enums/endpoints.enum";

// Company members (admins and dispatchers). Every call is business-account only:
// a member's token answers 403, and so does a company that isn't approved yet.
// The server emails invitations and temporary passwords; the app never sees them.
const memberPath = (id: string) =>
  `${EndpointsEnum.companyMembers}/${encodeURIComponent(id)}`;

class TeamService {
  // Every member in any status, oldest first
  async list(): Promise<TeamMember[]> {
    try {
      const response = await api.get<{ members: TeamMember[] }>(
        EndpointsEnum.companyMembers,
      );
      return response.data.members;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  async get(id: string): Promise<TeamMember> {
    try {
      const response = await api.get<{ member: TeamMember }>(memberPath(id));
      return response.data.member;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Creates the member as `invited` and emails a temporary password (valid 72h)
  async invite(payload: InviteMemberPayload): Promise<TeamMember> {
    try {
      const response = await api.post<{ member: TeamMember }>(
        EndpointsEnum.companyMembers,
        payload,
      );
      return response.data.member;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Invited members only. New temporary password; the old one stops working. Once a minute.
  async resendInvite(id: string): Promise<void> {
    try {
      await api.post(`${memberPath(id)}/resend-invitation`);
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Suspending (`status: "disabled"`) signs the member out at once
  async update(id: string, payload: UpdateMemberPayload): Promise<TeamMember> {
    try {
      const response = await api.patch<{ member: TeamMember }>(
        memberPath(id),
        payload,
      );
      return response.data.member;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Removes a member or withdraws an invitation; their sessions end at once
  async remove(id: string): Promise<void> {
    try {
      await api.delete(memberPath(id));
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }
}

export const teamService = new TeamService();
