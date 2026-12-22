import { api } from "../connection/api";
import { toApiError } from "../connection/api-error";
import { EndpointsEnum } from "../enums/endpoints.enum";

const postPath = (postId: string) => `${EndpointsEnum.forumPosts}/${encodeURIComponent(postId)}`;

const request = async <T>(call: () => Promise<{ data: T }>): Promise<T> => {
  try {
    return (await call()).data;
  } catch (error) {
    return Promise.reject(toApiError(error));
  }
};

// Mobile: services/forum.service.ts. Everything is signed by the company;
// `myVote` and `reportedByMe` are the company's
class ForumService {
  // `new`: pinned first, then own country, then newest. `top`: score, then newest
  getPosts(params: ForumPostsParams) {
    return request(() => api.get<PaginatedResponse<ForumPost>>(EndpointsEnum.forumPosts, { params }));
  }

  // Members, online and unanswered counts. Until the server has it (404) the page hides them
  getStats(category?: ForumCategory) {
    return request(() => api.get<ForumStats>(EndpointsEnum.forumStats, { params: category ? { category } : undefined }));
  }

  // 404: gone, hidden by the team, or blocked either way
  getPost(postId: string) {
    return request(() => api.get<ForumPost>(postPath(postId)));
  }

  // 429 FORUM_POST_LIMIT: 10 posts per company a day
  createPost(payload: CreateForumPostPayload) {
    return request(() => api.post<ForumPost>(EndpointsEnum.forumPosts, payload));
  }

  // Oldest first, like a thread
  getComments(postId: string, params: { page: number; limit: number }) {
    return request(() => api.get<PaginatedResponse<ForumComment>>(`${postPath(postId)}/comments`, { params }));
  }

  // 429 FORUM_COMMENT_LIMIT: 100 comments per company a day
  createComment(postId: string, body: string) {
    return request(() => api.post<ForumComment>(`${postPath(postId)}/comments`, { body }));
  }

  // null takes the vote back. Returns the post with the server's counts
  vote(postId: string, vote: ForumVote) {
    return request(() => api.put<ForumPost>(`${postPath(postId)}/vote`, { vote }));
  }

  // For good, with its comments, votes and reports. 403 FORUM_POST_NOT_YOURS
  deletePost(postId: string) {
    return request(() => api.delete<{ message: string }>(postPath(postId)));
  }

  // Once per company; 403 FORUM_OWN_POST on our own post
  report(postId: string) {
    return request(() => api.post<ForumPost>(`${postPath(postId)}/report`, {}));
  }
}

export const forumService = new ForumService();
