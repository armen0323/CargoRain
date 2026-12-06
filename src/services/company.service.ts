import { api } from "../connection/api";
import { toApiError } from "../connection/api-error";
import { EndpointsEnum } from "../enums/endpoints.enum";

const blockPath = (id: string) => `${EndpointsEnum.companyBlock}/${encodeURIComponent(id)}`;

// The API answers with a code in `error`, e.g. `{ error: "USER_ALREADY_BLOCKED" }`
const hasCode = (error: unknown, code: string) => {
  const body = (error as ApiError | undefined)?.error;
  return Array.isArray(body) ? body.includes(code) : body === code;
};

// Blocks are the whole company's: everyone in it shares one list. Approved
// companies only (403 ACCOUNT_NOT_APPROVED before that)
const companyPath = (id: string) => `${EndpointsEnum.company}/${encodeURIComponent(id)}`;
const favoritePath = (id: string) => `${EndpointsEnum.companyFavorite}/${encodeURIComponent(id)}`;

class CompanyService {
  // Any company id works, approved viewer or not. 404 USER_NOT_FOUND when gone
  async getProfile(id: string): Promise<CompanyProfile> {
    try {
      const response = await api.get<CompanyProfile>(companyPath(id));
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Loads waiting for a carrier, newest first; empty for a carrier company
  async getActiveLoads(id: string, params: { page: number; limit: number }): Promise<PaginatedResponse<Cargo>> {
    try {
      const response = await api.get<PaginatedResponse<Cargo>>(`${companyPath(id)}/active-loads`, { params });
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Active truck posts, newest first; empty for a customer company
  async getActiveTrucks(id: string, params: { page: number; limit: number }): Promise<PaginatedResponse<Truck>> {
    try {
      const response = await api.get<PaginatedResponse<Truck>>(`${companyPath(id)}/active-trucks`, { params });
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Newest first (mock data on the server for now)
  async getReviews(id: string, params: { page: number; limit: number }): Promise<PaginatedResponse<CompanyReview> & { rating?: CompanyRating }> {
    try {
      const response = await api.get<PaginatedResponse<CompanyReview> & { rating?: CompanyRating }>(`${companyPath(id)}/reviews`, { params });
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Into / out of the signed-in person's own list. On remove, `addedBy`
  // (`business` or a member id) takes it out of someone else's list instead —
  // business account and admins only. Already in the wanted state
  // (USER_ALREADY_AS_FAVORITE, 409, USER_IS_NOT_YOUR_FAVORITE) is success
  async setFavorite(id: string, isFavorite: boolean, addedBy?: string): Promise<void> {
    try {
      await (isFavorite
        ? api.post(favoritePath(id))
        : api.delete(favoritePath(id), {
            params: addedBy ? { addedBy } : undefined,
          }));
    } catch (error) {
      const apiError = toApiError(error) as ApiError;
      const alreadyDone = isFavorite ? apiError?.status === 409 || hasCode(apiError, "USER_ALREADY_AS_FAVORITE") : hasCode(apiError, "USER_IS_NOT_YOUR_FAVORITE");
      if (alreadyDone) return;
      return Promise.reject(apiError);
    }
  }

  // Favorite companies, newest mark first. The business account and admins get
  // every list of our company (one item per mark), a dispatcher its own
  async getFavorites(params: { page: number; limit: number }): Promise<PaginatedResponse<FavoriteCompany>> {
    try {
      const response = await api.get<PaginatedResponse<FavoriteCompany>>(EndpointsEnum.companyFavorites, { params });
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Name or docket contains `query` (2–100 chars, trimmed), ordered by name
  async search(params: { query: string; page: number; limit: number }): Promise<PaginatedResponse<CompanySearchResult>> {
    try {
      const response = await api.get<PaginatedResponse<CompanySearchResult>>(EndpointsEnum.companySearch, { params });
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Newest block first
  async getBlocked(params: { page: number; limit: number }): Promise<PaginatedResponse<BlockedCompany>> {
    try {
      const response = await api.get<PaginatedResponse<BlockedCompany>>(EndpointsEnum.companyBlocked, { params });
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Its loads leave our board and it leaves every favorite list of our company.
  // Already blocked (400 USER_ALREADY_BLOCKED, or 409 from a parallel request)
  // is the wanted state, so it counts as success
  async block(id: string): Promise<void> {
    try {
      await api.post(blockPath(id));
    } catch (error) {
      const apiError = toApiError(error) as ApiError;
      const alreadyBlocked = apiError?.status === 409 || hasCode(apiError, "USER_ALREADY_BLOCKED");
      if (alreadyBlocked) return;
      return Promise.reject(apiError);
    }
  }

  // Its loads show on the board again; it isn't put back into favorites.
  // Not blocked (400 USER_IS_NOT_YOUR_BLOCK_LIST) is the wanted state too
  async unblock(id: string): Promise<void> {
    try {
      await api.delete(blockPath(id));
    } catch (error) {
      const apiError = toApiError(error) as ApiError;
      if (hasCode(apiError, "USER_IS_NOT_YOUR_BLOCK_LIST")) return;
      return Promise.reject(apiError);
    }
  }
}

export const companyService = new CompanyService();
