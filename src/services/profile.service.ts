import { api } from "../connection/api";
import { toApiError } from "../connection/api-error";
import { EndpointsEnum } from "../enums/endpoints.enum";

class ProfileService {
  async getProfile(): Promise<User> {
    try {
      const response = await api.get<User>(EndpointsEnum.profile);
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  async updateProfile(data: UpdateProfilePayload): Promise<void> {
    try {
      await api.put(EndpointsEnum.profile, data);
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Permanent: removes the account and everything it owns; tokens stop working
  async deleteProfile(): Promise<void> {
    try {
      await api.delete(EndpointsEnum.profile);
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  async updateEmailNotifications(isEmailNotification: boolean): Promise<void> {
    try {
      await api.patch(EndpointsEnum.emailNotifications, { isEmailNotification });
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }
}

export const profileService = new ProfileService();
