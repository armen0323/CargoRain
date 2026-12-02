import { api } from "../connection/api";
import { toApiError } from "../connection/api-error";
import { EndpointsEnum } from "../enums/endpoints.enum";

class LegalService {
  // Localized by the `lang-x` header the api instance already sends
  async getDocument(key: LegalKey): Promise<LegalDocument> {
    try {
      const response = await api.get<LegalDocument>(
        `${EndpointsEnum.legal}/${key}`,
      );
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }
}

export const legalService = new LegalService();
