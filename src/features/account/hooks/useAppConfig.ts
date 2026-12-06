import { appConfigService } from "@/services/app-config.service";
import { useQuery } from "@tanstack/react-query";

// GET /app-config: public settings the admins edit (support email, currencies).
// Rarely changes, so one fetch per session is enough
const useAppConfig = () =>
  useQuery<AppConfig, ApiError>({
    queryKey: ["app-config"],
    queryFn: () => appConfigService.get(),
    staleTime: Infinity,
  });

export default useAppConfig;
