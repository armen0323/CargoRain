import { useEffect, useState, type RefObject } from "react";
import { stripLocale } from "@/i18next/locale";

// Scroll behaviour shared by the long lists (forum, Board)

// Is the element (a page header, the Board's search) still on screen?
export const useIsOnScreen = (ref: RefObject<HTMLElement | null>) => {
  const [isOnScreen, setIsOnScreen] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setIsOnScreen(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return isOnScreen;
};

// True after two screens of scrolling: time to offer "Back to top"
export const useIsScrolledFar = () => {
  const [isFar, setIsFar] = useState(false);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setIsFar(window.scrollY > window.innerHeight * 2);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  return isFar;
};

// Opening an item (a link under `itemPath`, e.g. "/forum/") remembers the scroll;
// coming back, with the list still cached, puts the reader where they were.
// `itemPath` can be several (a constant, not a new array each render). `exceptPath`: a link there that isn't an item ("/forum/new")
export const useScrollMemory = ({ key, itemPath, exceptPath, isReady }: { key: string; itemPath: string | string[]; exceptPath?: string; isReady: boolean }) => {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const href = stripLocale((event.target as Element | null)?.closest?.("a[href]")?.getAttribute("href") ?? "");
      const isItem = [itemPath].flat().some((path) => href.startsWith(path));
      if (isItem && !(exceptPath && href.startsWith(exceptPath))) sessionStorage.setItem(key, String(window.scrollY));
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [key, itemPath, exceptPath]);

  useEffect(() => {
    if (!isReady) return;
    const saved = Number(sessionStorage.getItem(key));
    sessionStorage.removeItem(key);
    if (saved > 0) requestAnimationFrame(() => window.scrollTo({ top: saved }));
  }, [key, isReady]);
};
