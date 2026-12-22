// How often an open page reloads by itself, without sockets
export const LIVE_OFFERS_MS = 10_000;
export const LIVE_LISTING_MS = 30_000;

// After a network or server failure: ask less often until it works again
const AFTER_ERROR_MS = 60_000;

export interface LiveOptions {
  every: number;
  // Hold still for now, e.g. while the person is answering in a dialog
  isPaused?: boolean;
}

// The server's final "no" (gone, not allowed...): asking again changes nothing. 408 and 429 only mean "later"
const isFinalError = (error: unknown) => {
  const status = (error as ApiError | null)?.status;
  return !!status && status >= 400 && status < 500 && status !== 408 && status !== 429;
};

// A reload asks for every loaded page again, so only a list still on its first page reloads by itself
export const isFirstPageOnly = (data: unknown) => ((data as { pages?: unknown[] }).pages?.length ?? 0) <= 1;

// A query's `refetchInterval` while its page is open. React Query runs the timer: it counts from the
// last fetch and stops in a hidden tab and offline. `canPoll` looks at the loaded data
// (mobile: helpers/hooks/useLivePolling.ts)
export const livePolling =
  (live?: LiveOptions, canPoll?: (data: unknown) => boolean) =>
  ({ state }: { state: { data: unknown; error: unknown; status: string } }): number | false => {
    if (!live || live.isPaused || state.data === undefined || isFinalError(state.error)) return false;
    if (canPoll && !canPoll(state.data)) return false;
    return state.status === "error" ? Math.max(live.every, AFTER_ERROR_MS) : live.every;
  };
