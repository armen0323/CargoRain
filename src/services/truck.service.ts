import { api } from "../connection/api";
import { toApiError } from "../connection/api-error";
import { EndpointsEnum } from "../enums/endpoints.enum";

// Trucks a carrier (or combo) company posts as free capacity.
// The backend builds these endpoints from TRUCK_API.md; until then they answer 404
class TruckService {
  // Only carrier and combo companies may post a truck (403 FORBIDDEN otherwise)
  async addTruck(payload: AddTruckPayload): Promise<void> {
    if (process.env.NODE_ENV === "development") console.log("[POST /truck]", JSON.stringify(payload, null, 2));
    try {
      await api.post(EndpointsEnum.truck, payload);
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }
}

export const truckService = new TruckService();
