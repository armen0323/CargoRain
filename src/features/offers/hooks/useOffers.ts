import { cargoQueryKey } from "@/features/freight/hooks/useAddCargo";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { isFirstPageOnly, livePolling, type LiveOptions } from "@/helpers/utils/live-polling";
import { offerService } from "@/services/offer.service";
import { useSettingsStore } from "@/store/settings.store";
import { type InfiniteData, type QueryClient, useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui";
import { useTranslation } from "react-i18next";

const offersQueryKey = ["offers"] as const;
const offersKey = (id: string) => [...offersQueryKey, "received", id] as const;
const sentOfferKey = (id: string) => [...offersQueryKey, "sent", id] as const;
// The company's offers on every load (the all offers page)
const madeListKey = [...offersQueryKey, "all", "made"] as const;
const receivedListKey = [...offersQueryKey, "all", "received"] as const;
const LIST_PAGE_SIZE = 20;

// Changes the offers in a loaded list at once, before the reload brings the
// server's own answer
const patchList = <T>(queryClient: QueryClient, queryKey: readonly string[], patch: (offers: T[]) => T[]) =>
  queryClient.setQueriesData<InfiniteData<PaginatedResponse<T>>>(
    { queryKey },
    (data) =>
      data && {
        ...data,
        pages: data.pages.map((page) => ({ ...page, data: patch(page.data) })),
      },
  );

// What offers change on the loads themselves: the count on my cards
// (offersCount) and the button on a load's page (canMakeOffer)
const refreshLoads = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: [...cargoQueryKey, "mine"] });
  queryClient.invalidateQueries({ queryKey: [...cargoQueryKey, "details"] });
};

// Something happened to an offer elsewhere (a push, or the server refused
// because this page was out of date): reload every offer and load
export const refreshOffers = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: offersQueryKey });
  refreshLoads(queryClient);
};

// The offers shown on one load's page; resolves when they're loaded again
export const refreshOffersOn = (queryClient: QueryClient, id: string) =>
  Promise.all([queryClient.invalidateQueries({ queryKey: offersKey(id) }), queryClient.invalidateQueries({ queryKey: sentOfferKey(id) })]);

// The server's "no" to an out-of-date screen: not allowed any more (403),
// withdrawn or the load is gone (404), already answered (409)
const isOutOfDate = (error: ApiError) => [403, 404, 409].includes(error.status ?? 0);

// 403 and 404 are final answers: asking again gives the same one
const retry = (count: number, error: ApiError) => error.status !== 403 && error.status !== 404 && count < 2;

// The offers on one of my loads (its page and the offers page)
export const useOffers = (id: string, enabled = true, live?: LiveOptions) => {
  return useQuery<Offer[], ApiError>({
    queryKey: offersKey(id),
    queryFn: () => offerService.getOffers(id),
    enabled: enabled && !!id,
    retry,
    refetchInterval: livePolling(live),
  });
};

// Only a waiting offer can change by itself: the owner answers it
const isWaiting = (offer: unknown) => (offer as MyOffer | null)?.status === "pending";

// The newest offer my company made on this load, if any
export const useSentOffer = (id: string, enabled = true, live?: LiveOptions) => {
  return useQuery<MyOffer | null, ApiError>({
    queryKey: sentOfferKey(id),
    queryFn: () => offerService.getSentOffer(id),
    enabled: enabled && !!id,
    retry,
    refetchInterval: livePolling(live, isWaiting),
  });
};

// The locale is in the list keys: the server names places in the request language
export const useMadeOffers = (live?: LiveOptions, enabled = true) => {
  const locale = useSettingsStore((s) => s.locale);
  const queryKey = [...madeListKey, locale];
  return useInfiniteQuery<PaginatedResponse<MadeOffer>, ApiError>({
    queryKey,
    queryFn: ({ pageParam }) =>
      offerService.getMadeOffers({
        page: pageParam as number,
        limit: LIST_PAGE_SIZE,
      }),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) => (pagination.page < pagination.totalPages ? pagination.page + 1 : undefined),
    enabled,
    retry,
    refetchInterval: livePolling(live, isFirstPageOnly),
  });
};

export const useReceivedOffers = (live?: LiveOptions, enabled = true) => {
  const locale = useSettingsStore((s) => s.locale);
  const queryKey = [...receivedListKey, locale];
  return useInfiniteQuery<PaginatedResponse<ReceivedOffer>, ApiError>({
    queryKey,
    queryFn: ({ pageParam }) =>
      offerService.getReceivedOffers({
        page: pageParam as number,
        limit: LIST_PAGE_SIZE,
      }),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) => (pagination.page < pagination.totalPages ? pagination.page + 1 : undefined),
    enabled,
    retry,
    refetchInterval: livePolling(live, isFirstPageOnly),
  });
};

export const useAnswerOffer = (id: string) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();

  return useMutation<Offer[], ApiError, { offerId: string; status: OfferAnswer }>({
    mutationFn: ({ offerId, status }) => offerService.answerOffer(id, offerId, status),
    // A reload already on its way would bring back the list from before
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: offersKey(id) });
    },
    onSuccess: (offers, { status }) => {
      queryClient.setQueryData(offersKey(id), offers);
      // Accepting one also declines the load's others
      const statuses = new Map(offers.map((o) => [o.id, o.status]));
      patchList<ReceivedOffer>(queryClient, receivedListKey, (list) => list.map((o) => ({ ...o, status: statuses.get(o.id) ?? o.status })));
      queryClient.invalidateQueries({ queryKey: receivedListKey });
      refreshLoads(queryClient);
      toast.show({ variant: "success", label: t(`offers.done.${status}`) });
    },
    onError: (error) => {
      if (isOutOfDate(error)) refreshOffers(queryClient);
      toast.show({
        variant: "danger",
        label: t("offers.answerFailed"),
        description: getApiErrorMessage(error, t),
      });
    },
  });
};

// Sends my offer, or saves the changes to the one already sent
export const useSaveOffer = (id: string, isEditing: boolean) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();

  return useMutation<MyOffer, ApiError, OfferPayload>({
    mutationFn: (payload) => (isEditing ? offerService.editOffer(id, payload) : offerService.sendOffer(id, payload)),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: sentOfferKey(id) });
    },
    onSuccess: (offer) => {
      queryClient.setQueryData(sentOfferKey(id), offer);
      patchList<MadeOffer>(queryClient, madeListKey, (list) => list.map((o) => (o.id === offer.id ? { ...o, ...offer } : o)));
      queryClient.invalidateQueries({ queryKey: madeListKey });
      refreshLoads(queryClient);
      toast.show({
        variant: "success",
        label: t(isEditing ? "offers.updated" : "offers.sent"),
      });
      router.push(`/freight/${encodeURIComponent(id)}`);
    },
    onError: (error) => {
      toast.show({
        variant: "danger",
        label: t(isEditing ? "offers.updateFailed" : "offers.sendFailed"),
        description: getApiErrorMessage(error, t),
      });
      // This form can't be sent any more: back to the load, which shows why
      if (isOutOfDate(error)) {
        refreshOffers(queryClient);
        router.push(`/freight/${encodeURIComponent(id)}`);
      }
    },
  });
};

export const useDeleteOffer = (id: string) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();

  return useMutation<void, ApiError, void>({
    mutationFn: () => offerService.deleteOffer(id),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: sentOfferKey(id) });
    },
    onSuccess: () => {
      queryClient.setQueryData(sentOfferKey(id), null);
      patchList<MadeOffer>(queryClient, madeListKey, (list) => list.filter((o) => o.load?.id !== id || o.status !== "pending"));
      // An older declined offer may be the newest one now
      refreshOffers(queryClient);
      toast.show({ variant: "success", label: t("offers.deleted") });
    },
    onError: (error) => {
      if (isOutOfDate(error)) refreshOffers(queryClient);
      toast.show({
        variant: "danger",
        label: t("offers.deleteFailed"),
        description: getApiErrorMessage(error, t),
      });
    },
  });
};
