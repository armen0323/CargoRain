import { api } from "../connection/api";
import { toApiError } from "../connection/api-error";
import { EndpointsEnum } from "../enums/endpoints.enum";

class CompanyChangeService {
  // null when there's no open request (the API answers 404)
  async getCurrent(): Promise<CompanyChangeRequest | null> {
    try {
      const response = await api.get<CompanyChangeRequest>(
        EndpointsEnum.companyChangeRequestCurrent,
      );
      return response.data;
    } catch (error) {
      const apiError = toApiError(error) as ApiError;
      if (apiError?.status === 404) return null;
      return Promise.reject(apiError);
    }
  }

  async create(
    data: CreateCompanyChangePayload,
  ): Promise<CompanyChangeRequest> {
    try {
      const response = await api.post<CompanyChangeRequest>(
        EndpointsEnum.companyChangeRequests,
        data,
      );
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  async cancelCurrent(): Promise<void> {
    try {
      await api.delete(EndpointsEnum.companyChangeRequestCurrent);
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }
}

export const companyChangeService = new CompanyChangeService();
