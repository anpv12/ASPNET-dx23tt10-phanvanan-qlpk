export const INTRO_PHASE = {
  BEAT_1: "beat-1",
  BEAT_2: "beat-2",
  BEAT_3: "beat-3",
  FINAL_READY: "final-ready",
  IDENTITY_READY: "identity-ready",
  IDLE: "idle",
  LOGO_LIFTED: "logo-lifted",
};

const INTRO_PHASE_ORDER = [
  INTRO_PHASE.IDLE,
  INTRO_PHASE.BEAT_1,
  INTRO_PHASE.BEAT_2,
  INTRO_PHASE.BEAT_3,
  INTRO_PHASE.LOGO_LIFTED,
  INTRO_PHASE.IDENTITY_READY,
  INTRO_PHASE.FINAL_READY,
];

export const INTRO_PROGRESS_CLASSES = [
  { className: "is-beat-1", phase: INTRO_PHASE.BEAT_1 },
  { className: "is-beat-2", phase: INTRO_PHASE.BEAT_2 },
  { className: "is-beat-3", phase: INTRO_PHASE.BEAT_3 },
  { className: "is-logo-lifted", phase: INTRO_PHASE.LOGO_LIFTED },
  { className: "is-identity-ready", phase: INTRO_PHASE.IDENTITY_READY },
  { className: "is-final-ready", phase: INTRO_PHASE.FINAL_READY },
];

export function hasReachedIntroPhase(currentPhase, targetPhase) {
  const currentIndex = INTRO_PHASE_ORDER.indexOf(currentPhase);
  const targetIndex = INTRO_PHASE_ORDER.indexOf(targetPhase);

  return currentIndex >= 0 && targetIndex >= 0 && currentIndex >= targetIndex;
}
