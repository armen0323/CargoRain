import { api } from "../connection/api";
import { toApiError } from "../connection/api-error";
import { EndpointsEnum } from "../enums/endpoints.enum";

const notificationPath = (id: string) => `${EndpointsEnum.notifications}/${encodeURIComponent(id)}`;

const request = async <T>(call: () => Promise<{ data: T }>): Promise<T> => {
  try {
    return (await call()).data;
  } catch (error) {
    return Promise.reject(toApiError(error));
  }
};

// The signed-in person's own notifications (each team member has their own). Another's id is 404
class NotificationService {
  getAll(params: { page: number; limit: number; unread?: boolean }) {
    return request(() => api.get<PaginatedResponse<AppNotification>>(`${EndpointsEnum.notifications}/all`, { params }));
  }

  getOne(id: string) {
    return request(() => api.get<AppNotification>(notificationPath(id)));
  }

  // The bell badge
  async getUnreadCount() {
    return (await request(() => api.get<{ count: number }>(`${EndpointsEnum.notifications}/unread-count`))).count;
  }

  async markRead(id: string): Promise<void> {
    await request(() => api.patch(`${EndpointsEnum.notifications}/read/${encodeURIComponent(id)}`));
  }

  async markAllRead(): Promise<void> {
    await request(() => api.patch(`${EndpointsEnum.notifications}/read-all`));
  }

  async remove(id: string): Promise<void> {
    await request(() => api.delete(notificationPath(id)));
  }

  getSettings() {
    return request(() => api.get<NotificationSettings>(`${EndpointsEnum.notifications}/settings`));
  }

  // Any of push / listings / matching, at least one; answers the whole settings object
  updateSettings(changes: NotificationSettingsChange) {
    return request(() => api.patch<NotificationSettings>(`${EndpointsEnum.notifications}/settings`, changes));
  }

  // One device per person: registering moves the pushes to this browser. Call after every sign-in
  async registerPushToken(token: string): Promise<void> {
    await request(() => api.put(`${EndpointsEnum.notifications}/push-token`, { token, platform: "web" }));
  }

  // The browser's permission was taken away: this device gets no pushes until the next PUT. Not for the in-app switch
  async removePushToken(): Promise<void> {
    await request(() => api.delete(`${EndpointsEnum.notifications}/push-token`));
  }
}

export const notificationService = new NotificationService();
