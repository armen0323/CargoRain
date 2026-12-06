import { api } from "../connection/api";
import { toApiError } from "../connection/api-error";
import { EndpointsEnum } from "../enums/endpoints.enum";

const notificationPath = (id: string) => `${EndpointsEnum.notifications}/${encodeURIComponent(id)}`;

// The signed-in account's notifications. Only its own: another's id is 404 / 403
class NotificationService {
  async getAll(params: { page: number; limit: number }): Promise<PaginatedResponse<AppNotification>> {
    try {
      const response = await api.get<PaginatedResponse<AppNotification>>(`${EndpointsEnum.notifications}/all`, { params });
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  async markRead(id: string): Promise<void> {
    try {
      await api.patch(`${EndpointsEnum.notifications}/read/${encodeURIComponent(id)}`);
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await api.delete(notificationPath(id));
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }
}

export const notificationService = new NotificationService();
