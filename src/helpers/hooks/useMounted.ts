import { useEffect, useState } from "react";

export function useMounted(delay = 1500) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsMounted(true);
    }, delay);

    return () => {
      clearTimeout(timeout);
      setIsMounted(false);
    };
  }, [delay]);

  return isMounted;
}
