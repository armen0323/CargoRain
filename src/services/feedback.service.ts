import { api } from "../connection/api";
import { toApiError } from "../connection/api-error";
import { EndpointsEnum } from "../enums/endpoints.enum";

// POST /tickets: "Contact us". One-way; the answer is a thank-you already in the lang-x language
class FeedbackService {
  async send(payload: FeedbackPayload): Promise<string> {
    try {
      const response = await api.post<{ message: string }>(EndpointsEnum.tickets, payload);
      return response.data.message;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }
}

export const feedbackService = new FeedbackService();
