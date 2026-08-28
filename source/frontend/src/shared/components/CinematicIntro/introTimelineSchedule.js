import { INTRO_DURATION } from "./constants.js";
import { INTRO_PHASE } from "./introTimelinePhases.js";

export const REDUCED_INTRO_EXIT_DELAY = 3600;

const INTRO_TIMELINE_EVENTS = [
  { delay: 420, phase: INTRO_PHASE.BEAT_1 },
  { delay: 1500, phase: INTRO_PHASE.BEAT_2 },
  { delay: 2700, phase: INTRO_PHASE.BEAT_3 },
  { delay: 6760, phase: INTRO_PHASE.LOGO_LIFTED },
  { delay: 7360, phase: INTRO_PHASE.IDENTITY_READY },
  { delay: 8260, phase: INTRO_PHASE.FINAL_READY },
  { action: "close", delay: INTRO_DURATION },
];

export function createIntroTimelineTimers({ closeIntro, setPhase }) {
  return INTRO_TIMELINE_EVENTS.map(({ action, delay, phase }) =>
    window.setTimeout(() => {
      if (phase) {
        setPhase(phase);
        return;
      }

      if (action === "close") {
        closeIntro();
      }
    }, delay),
  );
}
