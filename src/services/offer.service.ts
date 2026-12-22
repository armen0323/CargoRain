import { api } from "../connection/api";
import { toApiError } from "../connection/api-error";
import { EndpointsEnum } from "../enums/endpoints.enum";

const offersPath = (cargoId: string) => `${EndpointsEnum.cargo}/${encodeURIComponent(cargoId)}/offers`;

// Offers on loads (trucks have none). Carriers and combo companies make them;
// the load's own company answers
class OfferService {
  // Every offer my company made, newest first, each with its load. Carrier and
  // combo only; a dispatcher gets the ones they made themselves
  async getMadeOffers(params: OfferListParams): Promise<PaginatedResponse<MadeOffer>> {
    try {
      const response = await api.get<PaginatedResponse<MadeOffer>>(EndpointsEnum.offersMade, { params });
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Every offer made on my company's loads, newest first, each with its load.
  // Customer and combo only; a dispatcher gets those on the loads they posted
  async getReceivedOffers(params: OfferListParams): Promise<PaginatedResponse<ReceivedOffer>> {
    try {
      const response = await api.get<PaginatedResponse<ReceivedOffer>>(EndpointsEnum.offersReceived, { params });
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Offers other companies made on my load, newest first. Only the load's
  // company; a dispatcher only on the loads they posted (403 otherwise)
  async getOffers(cargoId: string): Promise<Offer[]> {
    try {
      const response = await api.get<{ offers: Offer[] }>(offersPath(cargoId));
      return response.data.offers;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Accept or decline a pending offer on my load (409 once answered); returns
  // the updated list. Accepting declines the other pending ones. It doesn't
  // attach the carrier: the load stays on the board
  async answerOffer(cargoId: string, offerId: string, status: OfferAnswer): Promise<Offer[]> {
    try {
      const response = await api.patch<{ offers: Offer[] }>(`${offersPath(cargoId)}/${encodeURIComponent(offerId)}`, { status });
      return response.data.offers;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // My company's newest offer on someone else's load, whatever its status;
  // null without one
  async getSentOffer(cargoId: string): Promise<MyOffer | null> {
    try {
      const response = await api.get<{ offer: MyOffer | null }>(`${offersPath(cargoId)}/mine`);
      return response.data.offer ?? null;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // 403 OFFER_NOT_ALLOWED when canMakeOffer is no longer true
  async sendOffer(cargoId: string, payload: OfferPayload): Promise<MyOffer> {
    try {
      const response = await api.post<{ offer: MyOffer }>(offersPath(cargoId), payload);
      return response.data.offer;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Replaces the whole pending offer: a field left out is cleared. 409 once
  // answered, 403 for a dispatcher when a colleague made it
  async editOffer(cargoId: string, payload: OfferPayload): Promise<MyOffer> {
    try {
      const response = await api.put<{ offer: MyOffer }>(`${offersPath(cargoId)}/mine`, payload);
      return response.data.offer;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Takes back the pending offer; the same errors as editOffer
  async deleteOffer(cargoId: string): Promise<void> {
    try {
      await api.delete(`${offersPath(cargoId)}/mine`);
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }
}

export const offerService = new OfferService();
