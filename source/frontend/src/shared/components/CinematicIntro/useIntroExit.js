import { useCallback, useRef, useState } from "react";
import useCancelableTimeout from "../../hooks/useCancelableTimeout.js";
import { EXIT_DURATION } from "./constants.js";

export default function useIntroExit() {
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const closingRef = useRef(false);
  const { setTimer } = useCancelableTimeout();

  const closeIntro = useCallback(() => {
    if (closingRef.current) return;

    closingRef.current = true;
    setLeaving(true);

    setTimer(() => {
      try {
        if (document.startViewTransition) {
          const transition = document.startViewTransition(() => setVisible(false));
          transition.finished?.catch(() => {});
        } else {
          setVisible(false);
        }
      } catch {
        setVisible(false);
      }
    }, EXIT_DURATION);
  }, [setTimer]);

  return { closeIntro, leaving, visible };
}
