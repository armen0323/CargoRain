import { geoService } from "@/services/geo.service";
import { useQuery } from "@tanstack/react-query";

// Truck route between two points (POST /geo/route), for the preview before posting a load
const useRoutePreview = (from?: GeoPoint, to?: GeoPoint) =>
  useQuery<GeoRoute, ApiError>({
    queryKey: ["geo", "route", from?.lat, from?.lng, to?.lat, to?.lng],
    queryFn: ({ signal }) => geoService.route({ lat: (from as GeoPoint).lat, lng: (from as GeoPoint).lng }, { lat: (to as GeoPoint).lat, lng: (to as GeoPoint).lng }, signal),
    enabled: !!from && !!to,
    staleTime: 10 * 60 * 1000,
    retry: false,
  });

export default useRoutePreview;
