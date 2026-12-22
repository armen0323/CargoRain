import { api } from "../connection/api";
import { toApiError } from "../connection/api-error";
import { EndpointsEnum } from "../enums/endpoints.enum";

// Analytics: how far listings and company pages travel. Every share is its
// own call, own listings included; the server works out whose it was.
// 403 ACCOUNT_NOT_APPROVED before approval, 404 when the target is gone
class ShareService {
  async recordShare(payload: SharePayload): Promise<void> {
    try {
      await api.post(EndpointsEnum.shares, payload);
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }
}

export const shareService = new ShareService();
