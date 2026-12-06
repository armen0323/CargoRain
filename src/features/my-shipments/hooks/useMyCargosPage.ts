import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { cargoService } from "@/services/cargo.service";
import { useSettingsStore } from "@/store/settings.store";
import { myCargosQueryKey } from "./useMyCargos";

export const MY_CARGOS_PAGE_SIZE = 10;

// One page of GET /cargo/my-cargos, for the web table with pagination (mobile
// scrolls infinitely with useMyCargos). Same key prefix, so posting, editing,
// deleting or a status change refreshes it too. The previous page stays on
// screen while the next one loads.
const useMyCargosPage = (page: number, status?: CargoStatus) => {
  const locale = useSettingsStore((s) => s.locale);
  return useQuery<PaginatedResponse<MyCargo>, ApiError>({
    queryKey: [...myCargosQueryKey(status, locale), "page", page],
    queryFn: () => cargoService.getMyCargos({ page, limit: MY_CARGOS_PAGE_SIZE, status }),
    placeholderData: keepPreviousData,
  });
};

export default useMyCargosPage;
