import { authservice } from "@/services/auth.service";
import { teamService } from "@/services/team.service";
import { useAuthStore } from "@/store/auth.store";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const teamQueryKey = ["team"] as const;
const memberQueryKey = (id: string) => ["team", "member", id] as const;

// Who is signed in, from GET /profile (`account.role`); undefined until the profile loads
export const useAccountRole = () => useAuthStore((s) => s.user?.account?.role);

// The signed-in member's own id; undefined for the business account
export const useMyMemberId = () =>
  useAuthStore((s) => {
    const account = s.user?.account;
    return account && "id" in account ? account.id : undefined;
  });

export const useTeamMembers = (enabled = true) =>
  useQuery<TeamMember[], ApiError>({
    queryKey: teamQueryKey,
    queryFn: () => teamService.list(),
    enabled,
  });

// One member; shows the copy from the team list right away while it refreshes
export const useTeamMember = (id: string) => {
  const queryClient = useQueryClient();
  return useQuery<TeamMember, ApiError>({
    queryKey: memberQueryKey(id),
    queryFn: () => teamService.get(id),
    initialData: () => queryClient.getQueryData<TeamMember[]>(teamQueryKey)?.find((m) => m.id === id),
    initialDataUpdatedAt: () => queryClient.getQueryState(teamQueryKey)?.dataUpdatedAt,
    // 404 = removed meanwhile; no point retrying
    retry: (count, error) => error.status !== 404 && error.status !== 400 && count < 2,
  });
};

// Writes the changed member into both caches so every screen updates at once
const useWriteMember = () => {
  const queryClient = useQueryClient();
  return (member: TeamMember) => {
    queryClient.setQueryData(memberQueryKey(member.id), member);
    queryClient.setQueryData<TeamMember[]>(teamQueryKey, (list) =>
      !list ? list : list.some((m) => m.id === member.id) ? list.map((m) => (m.id === member.id ? member : m)) : [...list, member],
    );
  };
};

export const useInviteMember = () => {
  const writeMember = useWriteMember();
  return useMutation<TeamMember, ApiError, InviteMemberPayload>({
    mutationFn: (payload) => teamService.invite(payload),
    onSuccess: writeMember,
  });
};

export const useUpdateMember = () => {
  const writeMember = useWriteMember();
  return useMutation<TeamMember, ApiError, { id: string; payload: UpdateMemberPayload }>({
    mutationFn: ({ id, payload }) => teamService.update(id, payload),
    onSuccess: writeMember,
  });
};

// The answer is only a message, so refetch to pick up the new `invitedAt`
export const useResendInvite = () => {
  const queryClient = useQueryClient();
  return useMutation<void, ApiError, string>({
    mutationFn: (id) => teamService.resendInvite(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: teamQueryKey });
      queryClient.invalidateQueries({ queryKey: memberQueryKey(id) });
    },
  });
};

export const useRemoveMember = () => {
  const queryClient = useQueryClient();
  return useMutation<void, ApiError, string>({
    mutationFn: (id) => teamService.remove(id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: memberQueryKey(id) });
      queryClient.setQueryData<TeamMember[]>(teamQueryKey, (list) => list?.filter((m) => m.id !== id));
    },
  });
};

// Invited member's first sign-in: sets their own password and starts the session
export const useAcceptInvitation = () => {
  const login = useAuthStore((s) => s.login);
  return useMutation<LoginResponse, ApiError, AcceptInvitationPayload>({
    mutationFn: (payload) => authservice.acceptInvitation(payload),
    onSuccess: (session) => login(session),
  });
};
