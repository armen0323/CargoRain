import { type InfiniteData, type QueryClient, useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { forumService } from "@/services/forum.service";

// Mobile: features/forum/hooks/useForum.ts
const PAGE_SIZE = 20;

export const forumQueryKey = ["forum"] as const;
const postListsKey = [...forumQueryKey, "posts"] as const;
// The list's filters beyond topic and sort: search text and "unanswered only"
export interface ForumListFilters {
  q?: string;
  unanswered?: boolean;
}
const postListKey = (category: ForumCategory | null, sort: ForumSort, filters: ForumListFilters = {}) =>
  [...postListsKey, { category, sort, ...(filters.q && { q: filters.q }), ...(filters.unanswered && { unanswered: true }) }] as const;
const postKey = (postId: string) => [...forumQueryKey, "post", postId] as const;
const commentsKey = (postId: string) => [...forumQueryKey, "comments", postId] as const;

type PostPages = InfiniteData<PaginatedResponse<ForumPost>>;
type CommentPages = InfiniteData<PaginatedResponse<ForumComment>>;

// 400 / 403 / 404 won't change on a retry: show them at once
const retryForum = (count: number, error: ApiError) => error.status !== 400 && error.status !== 403 && error.status !== 404 && count < 2;

const nextPage = ({ pagination }: PaginatedResponse<unknown>) => (pagination.page < pagination.totalPages ? pagination.page + 1 : undefined);

// Changes a post everywhere it is cached: every list (topic × sort) and its own page
const updateCachedPost = (queryClient: QueryClient, postId: string, update: (post: ForumPost) => ForumPost) => {
  queryClient.setQueriesData<PostPages>({ queryKey: postListsKey }, (data) =>
    data ? { ...data, pages: data.pages.map((page) => ({ ...page, data: page.data.map((p) => (p.id === postId ? update(p) : p)) })) } : data,
  );
  queryClient.setQueryData<ForumPost>(postKey(postId), (post) => (post ? update(post) : post));
};

// The forum list, by topic (null = all) and sort
export const useForumPosts = (category: ForumCategory | null, sort: ForumSort, enabled = true, filters: ForumListFilters = {}) =>
  useInfiniteQuery<PaginatedResponse<ForumPost>, ApiError>({
    queryKey: postListKey(category, sort, filters),
    queryFn: ({ pageParam }) =>
      forumService.getPosts({
        page: pageParam as number,
        limit: PAGE_SIZE,
        sort,
        ...(category && { category }),
        ...(filters.q && { q: filters.q }),
        ...(filters.unanswered && { unanswered: true }),
      }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    enabled,
    retry: retryForum,
    // Coming back to the tab must not push the feed down under the reader:
    // new posts wait behind the "N new posts" pill (useForumLatest)
    refetchOnWindowFocus: false,
  });

// The newest posts of a topic, checked every minute while the New list is open.
// The page compares them with the list on screen to offer "↑ N new posts"
export const useForumLatest = (category: ForumCategory | null, enabled = true) =>
  useQuery<ForumPost[], ApiError>({
    queryKey: [...forumQueryKey, "latest", category],
    queryFn: async () => (await forumService.getPosts({ page: 1, limit: PAGE_SIZE, sort: "new", ...(category && { category }) })).data,
    enabled,
    retry: false,
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
  });

// Members, online and unanswered counts. Optional: an error (no endpoint yet) shows nothing
export const useForumStats = (category: ForumCategory | null, enabled = true) =>
  useQuery<ForumStats, ApiError>({
    queryKey: [...forumQueryKey, "stats", category],
    queryFn: () => forumService.getStats(category ?? undefined),
    enabled,
    retry: false,
    staleTime: 60_000,
  });

// One post. A list's copy shows at once while the post itself loads
export const useForumPost = (postId: string, enabled = true) => {
  const queryClient = useQueryClient();
  return useQuery<ForumPost, ApiError>({
    queryKey: postKey(postId),
    queryFn: () => forumService.getPost(postId),
    enabled: enabled && !!postId,
    retry: retryForum,
    placeholderData: () =>
      queryClient
        .getQueriesData<PostPages>({ queryKey: postListsKey })
        .flatMap(([, data]) => data?.pages.flatMap((page) => page.data) ?? [])
        .find((p) => p.id === postId),
  });
};

// A post's comments, oldest first
export const useForumComments = (postId: string, enabled = true) =>
  useInfiniteQuery<PaginatedResponse<ForumComment>, ApiError>({
    queryKey: commentsKey(postId),
    queryFn: ({ pageParam }) => forumService.getComments(postId, { page: pageParam as number, limit: PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    enabled: enabled && !!postId,
    retry: retryForum,
  });

// Puts a new post into the cached New lists it belongs to (All and its own
// topic), right after the pinned posts, so it shows before the reload lands
const insertNewPost = (queryClient: QueryClient, post: ForumPost) => {
  for (const category of [null, post.category]) {
    queryClient.setQueryData<PostPages>(postListKey(category, "new"), (data) => {
      if (!data?.pages.length) return data;
      const [first, ...rest] = data.pages;
      if (first.data.some((p) => p.id === post.id)) return data;
      const pinned = first.data.filter((p) => p.isPinned);
      const others = first.data.filter((p) => !p.isPinned);
      return { ...data, pages: [{ ...first, data: [...pinned, post, ...others], pagination: { ...first.pagination, total: first.pagination.total + 1 } }, ...rest] };
    });
  }
};

// Publish a post: it opens on its own page and shows in the lists at once; then every list reloads
export const useCreateForumPost = () => {
  const queryClient = useQueryClient();
  return useMutation<ForumPost, ApiError, CreateForumPostPayload>({
    mutationFn: (payload) => forumService.createPost(payload),
    onSuccess: (post) => {
      queryClient.setQueryData(postKey(post.id), post);
      insertNewPost(queryClient, post);
      queryClient.invalidateQueries({ queryKey: postListsKey, refetchType: "all" });
    },
  });
};

// Add a comment: it lands at the end of the thread (when the last page is
// loaded) and the post's count goes up everywhere
export const useCreateForumComment = (postId: string) => {
  const queryClient = useQueryClient();
  return useMutation<ForumComment, ApiError, string>({
    mutationFn: (body) => forumService.createComment(postId, body),
    onSuccess: (comment) => {
      queryClient.setQueryData<CommentPages>(commentsKey(postId), (data) => {
        if (!data) return data;
        const last = data.pages[data.pages.length - 1];
        // More pages still to load: the comment comes with the last one
        if (nextPage(last)) return data;
        const pages = data.pages.map((page) => ({ ...page, pagination: { ...page.pagination, total: page.pagination.total + 1 } }));
        pages[pages.length - 1] = { ...pages[pages.length - 1], data: [...last.data, comment] };
        return { ...data, pages };
      });
      updateCachedPost(queryClient, postId, (p) => ({ ...p, commentsCount: p.commentsCount + 1 }));
    },
  });
};

// Like / dislike: the same one again takes it back. Shown at once, then the
// server's counts; a failure puts the post back as it was
export const useVoteForumPost = () => {
  const queryClient = useQueryClient();
  return useMutation<ForumPost, ApiError, { post: ForumPost; vote: Exclude<ForumVote, null> }, ForumPost>({
    mutationFn: ({ post, vote }) => forumService.vote(post.id, post.myVote === vote ? null : vote),
    onMutate: ({ post, vote }) => {
      const next: ForumVote = post.myVote === vote ? null : vote;
      updateCachedPost(queryClient, post.id, (p) => ({
        ...p,
        myVote: next,
        likes: p.likes - (p.myVote === "up" ? 1 : 0) + (next === "up" ? 1 : 0),
        dislikes: p.dislikes - (p.myVote === "down" ? 1 : 0) + (next === "down" ? 1 : 0),
      }));
      return post;
    },
    onSuccess: (post) => updateCachedPost(queryClient, post.id, () => post),
    onError: (_error, _variables, previous) => {
      if (previous) updateCachedPost(queryClient, previous.id, () => previous);
    },
  });
};

// Takes a post out of every cached list
const removeCachedPost = (queryClient: QueryClient, postId: string) =>
  queryClient.setQueriesData<PostPages>({ queryKey: postListsKey }, (data) => {
    if (!data?.pages.some((page) => page.data.some((p) => p.id === postId))) return data;
    return {
      ...data,
      pages: data.pages.map((page) => ({
        ...page,
        data: page.data.filter((p) => p.id !== postId),
        pagination: { ...page.pagination, total: Math.max(0, page.pagination.total - 1) },
      })),
    };
  });

// Delete a post (only offered when the post says canDelete). A 404 means it is
// already gone, so it leaves the lists the same way: the caller treats both as done
export const useDeleteForumPost = () => {
  const queryClient = useQueryClient();
  return useMutation<string | undefined, ApiError, string>({
    mutationFn: (postId) =>
      forumService.deletePost(postId).then(
        ({ message }) => message,
        (error: ApiError) => (error.status === 404 ? undefined : Promise.reject(error)),
      ),
    onSuccess: (_message, postId) => {
      removeCachedPost(queryClient, postId);
      queryClient.removeQueries({ queryKey: postKey(postId), type: "inactive" });
      queryClient.removeQueries({ queryKey: commentsKey(postId), type: "inactive" });
    },
  });
};

// Report to the team; the flag turns red everywhere
export const useReportForumPost = () => {
  const queryClient = useQueryClient();
  return useMutation<ForumPost, ApiError, string>({
    mutationFn: (postId) => forumService.report(postId),
    onSuccess: (post) => updateCachedPost(queryClient, post.id, () => post),
  });
};
