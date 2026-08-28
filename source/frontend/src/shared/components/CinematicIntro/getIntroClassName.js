import { hasReachedIntroPhase, INTRO_PROGRESS_CLASSES } from "./introTimelinePhases.js";

export default function getIntroClassName({ leaving, phase, reducedMotion }) {
  const classNames = ["cinematic-intro"];

  INTRO_PROGRESS_CLASSES.forEach(({ className, phase: requiredPhase }) => {
    if (reducedMotion || hasReachedIntroPhase(phase, requiredPhase)) {
      classNames.push(className);
    }
  });

  if (leaving) classNames.push("is-leaving");
  if (reducedMotion) classNames.push("is-reduced");

  return classNames.join(" ");
}
