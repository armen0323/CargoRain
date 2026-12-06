import { profileService } from "@/services/profile.service";
import { useAuthStore } from "@/store/auth.store";
import { useQuery } from "@tanstack/react-query";

export const profileQueryKey = ["profile"] as const;

// Fetches GET /profile and keeps the stored user in sync, so screens reading
// `useAuthStore().user` (e.g. the Account tab header) show fresh data too.
const useProfile = () => {
  const setUser = useAuthStore((s) => s.setUser);

  return useQuery({
    queryKey: profileQueryKey,
    queryFn: async () => {
      const profile = await profileService.getProfile();
      await setUser(profile);
      return profile;
    },
  });
};

export default useProfile;
