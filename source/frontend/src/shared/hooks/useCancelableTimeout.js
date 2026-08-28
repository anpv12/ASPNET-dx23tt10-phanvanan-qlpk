import { useCallback, useEffect, useRef } from "react";

export default function useCancelableTimeout() {
  const timeoutRef = useRef(null);

  const clearTimer = useCallback(() => {
    if (!timeoutRef.current) return;

    window.clearTimeout(timeoutRef.current);
    timeoutRef.current = null;
  }, []);

  const setTimer = useCallback(
    (callback, delay) => {
      clearTimer();
      timeoutRef.current = window.setTimeout(() => {
        timeoutRef.current = null;
        callback();
      }, delay);
    },
    [clearTimer],
  );

  useEffect(() => clearTimer, [clearTimer]);

  return { clearTimer, setTimer };
}
