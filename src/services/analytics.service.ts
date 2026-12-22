import { api } from "../connection/api";
import { toApiError } from "../connection/api-error";
import { EndpointsEnum } from "../enums/endpoints.enum";

class AnalyticsService {
  // The company's own Board statistics for whole UTC days `from`…`to` (both
  // included, at most 366). A dispatcher always gets only their own work.
  // Place names come in the `lang-x` language (sent on every request).
  // 400 ANALYTICS_INVALID_RANGE, 403 ACCOUNT_NOT_APPROVED / MEMBER_DISABLED,
  // 404 MEMBER_NOT_FOUND
  async getBoard(params: BoardAnalyticsParams): Promise<BoardAnalytics> {
    try {
      const response = await api.get<BoardAnalytics>(EndpointsEnum.analyticsBoard, { params });
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }
}

export const analyticsService = new AnalyticsService();
