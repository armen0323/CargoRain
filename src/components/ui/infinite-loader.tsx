"use client";

import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "./button";
import { Spinner } from "./spinner";

interface InfiniteLoaderProps {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
  // false: only the button loads more (a long feed stops growing by itself)
  auto?: boolean;
}

// End of an infinite list (mobile: FlatList onEndReached): loads the next page
// when it scrolls into view, with a button as a fallback for keyboard users.
export function InfiniteLoader({ hasNextPage, isFetchingNextPage, fetchNextPage, auto = true }: InfiniteLoaderProps) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !hasNextPage || !auto) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && !isFetchingNextPage && fetchNextPage(), { rootMargin: "400px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, auto]);

  if (!hasNextPage) return null;
  return (
    <div ref={ref} className="col-span-full flex justify-center py-4">
      {isFetchingNextPage ? (
        <Spinner />
      ) : (
        <Button variant="tertiary" size="sm" onClick={fetchNextPage}>
          {t("web.loadMore")}
        </Button>
      )}
    </div>
  );
}
