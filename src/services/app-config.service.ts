import { api } from "../connection/api";
import { toApiError } from "../connection/api-error";
import { EndpointsEnum } from "../enums/endpoints.enum";

// Public, no sign-in; cheap and rarely changes
class AppConfigService {
  async get(): Promise<AppConfig> {
    try {
      const response = await api.get<AppConfig>(EndpointsEnum.appConfig);
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }
}

export const appConfigService = new AppConfigService();
