import { useEffect, useState, useSyncExternalStore } from "react";
import { INTRO_PHASE } from "./introTimelinePhases.js";
import { createIntroTimelineTimers, REDUCED_INTRO_EXIT_DELAY } from "./introTimelineSchedule.js";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function getReducedMotionSnapshot() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function subscribeToReducedMotion(onStoreChange) {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener("change", onStoreChange);

  return () => media.removeEventListener("change", onStoreChange);
}

export default function useIntroTimeline({ closeIntro, visible }) {
  const [phase, setPhase] = useState(INTRO_PHASE.IDLE);
  const reducedMotion = useSyncExternalStore(subscribeToReducedMotion, getReducedMotionSnapshot, () => false);

  useEffect(() => {
    if (!visible) return undefined;

    if (reducedMotion) {
      const reducedTimer = window.setTimeout(() => closeIntro(), REDUCED_INTRO_EXIT_DELAY);
      return () => window.clearTimeout(reducedTimer);
    }

    const timers = createIntroTimelineTimers({ closeIntro, setPhase });

    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [visible, closeIntro, reducedMotion]);

  return { phase, reducedMotion };
}
