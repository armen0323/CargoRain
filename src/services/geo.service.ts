import { api } from "../connection/api";
import { toApiError } from "../connection/api-error";
import { EndpointsEnum } from "../enums/endpoints.enum";

// Settlement search, reverse lookup and truck routes (all /geo/*, 300 requests/min per account)
class GeoService {
  async search(q: string, limit = 10, signal?: AbortSignal): Promise<GeoPlace[]> {
    try {
      const response = await api.get<GeoSearchResponse>(
        EndpointsEnum.geoSearch,
        { params: { q, limit }, signal },
      );
      return response.data.results ?? [];
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  async reverse(point: GeoPoint, signal?: AbortSignal): Promise<GeoReverseResponse> {
    try {
      const response = await api.get<GeoReverseResponse>(
        EndpointsEnum.geoReverse,
        { params: point, signal },
      );
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  async route(from: GeoPoint, to: GeoPoint, signal?: AbortSignal): Promise<GeoRoute> {
    try {
      const response = await api.post<GeoRoute>(
        EndpointsEnum.geoRoute,
        { from, to },
        { signal },
      );
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }
}

export const geoService = new GeoService();
