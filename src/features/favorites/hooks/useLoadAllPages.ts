import { useEffect } from "react";

// Favorites filters, counts and sorts in the browser (the API does neither), so it needs
// the whole list: the next page follows the last one by itself. A failed page stops it;
// the list's "Load more" button tries again
export const useLoadAllPages = ({
  data,
  hasNextPage,
  isFetching,
  isFetchNextPageError,
  fetchNextPage,
}: {
  data?: { pages: unknown[] };
  hasNextPage: boolean;
  isFetching: boolean;
  isFetchNextPageError: boolean;
  fetchNextPage: () => void;
}) => {
  // A quick page can arrive without `isFetching` ever rendering as true, so the page count also starts the next one
  const loadedPages = data?.pages.length;
  useEffect(() => {
    if (hasNextPage && !isFetching && !isFetchNextPageError) fetchNextPage();
  }, [loadedPages, hasNextPage, isFetching, isFetchNextPageError, fetchNextPage]);
};
