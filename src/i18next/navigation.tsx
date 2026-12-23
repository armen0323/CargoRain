"use client";

import NextLink from "next/link";
import { usePathname as useNextPathname, useRouter as useNextRouter } from "next/navigation";
import { useCallback, useMemo, type ComponentProps } from "react";
import type { LanguageCode } from "@/features/preferences/languages";
import { LOCALE_COOKIE, stripLocale, withLocale } from "./locale";
import { useLocale } from "./locale-context";

// Next's Link, useRouter and usePathname with the language handled here: the app writes and
// compares paths without it ("/board"), the address bar shows it ("/hy/board").
// Use these, not next/link and next/navigation (eslint checks it)

export default function Link({ href, ...props }: ComponentProps<typeof NextLink>) {
  const locale = useLocale();
  return <NextLink href={typeof href === "string" ? withLocale(href, locale) : href} {...props} />;
}

export function useRouter() {
  const router = useNextRouter();
  const locale = useLocale();
  return useMemo(
    (): typeof router => ({
      ...router,
      push: (href, options) => router.push(withLocale(href, locale), options),
      replace: (href, options) => router.replace(withLocale(href, locale), options),
      prefetch: (href, options) => router.prefetch(withLocale(href, locale), options),
    }),
    [router, locale],
  );
}

export const usePathname = () => stripLocale(useNextPathname());

const YEAR_SECONDS = 31_536_000;

// Switches the language: the same page, filters included, under the other prefix
export function useSetLocale() {
  const router = useNextRouter();
  return useCallback(
    (locale: LanguageCode) => {
      document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${YEAR_SECONDS}; samesite=lax`;
      const { pathname, search } = window.location;
      router.replace(withLocale(stripLocale(pathname) + search, locale), { scroll: false });
    },
    [router],
  );
}
