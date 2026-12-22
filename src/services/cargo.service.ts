import { BoardSort } from "../consts";
import { api } from "../connection/api";
import { toApiError } from "../connection/api-error";
import { EndpointsEnum } from "../enums/endpoints.enum";

class CargoService {
  // Only Customer companies may post; the API answers 400 with a message otherwise
  async addCargo(payload: AddCargoPayload): Promise<void> {
    try {
      await api.post(EndpointsEnum.cargo, payload);
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Only the owner company and its team (403 CARGO_NOT_OWNED otherwise)
  async updateCargo(id: string, payload: EditCargoPayload): Promise<void> {
    try {
      await api.put(`${EndpointsEnum.cargo}/${id}`, payload);
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  async getCargo(id: string): Promise<CargoDetails> {
    try {
      const response = await api.get<{ cargo: CargoDetails }>(`${EndpointsEnum.cargo}/${id}`);
      return response.data.cargo;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // POST / DELETE /cargo/favorite/{id}. 409 on add (already a favorite) and 404 on remove
  // (not a favorite) mean the load is already in the wanted state, so they count as success
  async setFavorite(id: string, isFavorite: boolean): Promise<void> {
    const url = `${EndpointsEnum.cargoFavorite}/${id}`;
    try {
      await (isFavorite ? api.post(url) : api.delete(url));
    } catch (error) {
      const apiError = toApiError(error) as ApiError;
      const alreadyDone = isFavorite ? apiError?.status === 409 : apiError?.status === 404;
      if (alreadyDone) return;
      return Promise.reject(apiError);
    }
  }

  // GET /cargo/favorites: the caller's favorite loads, board-shaped plus `status`
  async getFavorites(params: FavoriteCargosParams): Promise<PaginatedResponse<FavoriteCargo>> {
    try {
      const response = await api.get<PaginatedResponse<FavoriteCargo>>(EndpointsEnum.cargoFavorites, { params });
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // The signed-in company's own loads, every status unless `status` is given
  async getMyCargos(params: MyCargosParams): Promise<PaginatedResponse<MyCargo>> {
    try {
      const response = await api.get<PaginatedResponse<MyCargo>>(EndpointsEnum.myCargos, { params });
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Only the owner or the attached carrier may; the server checks the transition
  async setStatus(id: string, status: CargoStatus): Promise<void> {
    try {
      await api.patch(`${EndpointsEnum.cargoSetStatus}/${id}/${encodeURIComponent(status)}`);
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Owner only (403 CARGO_NOT_OWNED otherwise); removes the load for good
  async deleteCargo(id: string): Promise<void> {
    try {
      await api.delete(`${EndpointsEnum.cargo}/${id}`);
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Trucks that fit this load, by the same rule as the MATCHING_TRUCKS push:
  // board-shaped items. Only the posting company (403 otherwise, 404 if gone);
  // a load that already has a carrier, or isn't active, gets an empty page
  async getMatchingTrucks(cargoId: string, params: { page: number; limit: number }): Promise<PaginatedResponse<Truck>> {
    try {
      const response = await api.get<PaginatedResponse<Truck>>(`${EndpointsEnum.cargo}/${encodeURIComponent(cargoId)}/matching-trucks`, { params });
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  async getBoard(params: CargoBoardFilters & { sort: BoardSort; page: number; limit: number }): Promise<PaginatedResponse<Cargo>> {
    try {
      const response = await api.get<PaginatedResponse<Cargo>>(EndpointsEnum.cargoBoard, { params });
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }
}

export const cargoService = new CargoService();
