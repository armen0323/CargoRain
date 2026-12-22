import { api } from "../connection/api";
import { toApiError } from "../connection/api-error";
import { EndpointsEnum } from "../enums/endpoints.enum";

const truckPath = (id: string) => `${EndpointsEnum.truck}/${encodeURIComponent(id)}`;
const favoritePath = (id: string) => `${EndpointsEnum.truckFavorite}/${encodeURIComponent(id)}`;

// Free trucks a carrier (or combo) company posts. Posting, editing and the own
// list are carrier / combo only (403 FORBIDDEN for a customer); favorites are
// customer / combo only (403 FORBIDDEN for a carrier)
class TruckService {
  async addTruck(payload: AddTruckPayload): Promise<{ id: string }> {
    try {
      const response = await api.post<{ message: string; id: string }>(EndpointsEnum.truck, payload);
      return { id: response.data.id };
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // 404 TRUCK_NOT_FOUND: unknown, or another company's post that is no longer active
  async getTruck(id: string): Promise<TruckDetails> {
    try {
      const response = await api.get<{ truck: TruckDetails }>(truckPath(id));
      return response.data.truck;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  async editTruck(id: string, payload: EditTruckPayload): Promise<void> {
    try {
      await api.put(truckPath(id), payload);
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  async deleteTruck(id: string): Promise<void> {
    try {
      await api.delete(truckPath(id));
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Other companies' active posts. A To area also matches any-direction trucks
  // Loads that fit this truck, by the same rule as the MATCHING_LOAD push:
  // board-shaped items. Only the posting company (403 otherwise, 404 if gone);
  // an inactive post gets an empty page
  async getMatchingLoads(truckId: string, params: { page: number; limit: number }): Promise<PaginatedResponse<Cargo>> {
    try {
      const response = await api.get<PaginatedResponse<Cargo>>(`${truckPath(truckId)}/matching-loads`, { params });
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Other companies' active posts, newest first by default
  async getBoard(params: TruckListParams & TruckBoardFilters): Promise<PaginatedResponse<Truck>> {
    try {
      const response = await api.get<PaginatedResponse<Truck>>(EndpointsEnum.truckBoard, { params });
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // The company's own posts in every status (or `status`)
  async getMyTrucks(params: TruckListParams): Promise<PaginatedResponse<Truck>> {
    try {
      const response = await api.get<PaginatedResponse<Truck>>(EndpointsEnum.myTrucks, { params });
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  async getFavorites(params: TruckListParams): Promise<PaginatedResponse<FavoriteTruck>> {
    try {
      const response = await api.get<PaginatedResponse<FavoriteTruck>>(EndpointsEnum.truckFavorites, { params });
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Into / out of the caller's own list. Already in the wanted state
  // (TRUCK_ALREADY_AS_FAVORITE on add, TRUCK_IS_NOT_YOUR_FAVORITE on remove) counts as success
  async setFavorite(id: string, isFavorite: boolean): Promise<void> {
    try {
      await (isFavorite ? api.post(favoritePath(id)) : api.delete(favoritePath(id)));
    } catch (error) {
      const apiError = toApiError(error) as ApiError;
      const codes = [apiError?.error].flat();
      const alreadyDone = codes.includes(isFavorite ? "TRUCK_ALREADY_AS_FAVORITE" : "TRUCK_IS_NOT_YOUR_FAVORITE");
      if (alreadyDone) return;
      return Promise.reject(apiError);
    }
  }
}

export const truckService = new TruckService();
