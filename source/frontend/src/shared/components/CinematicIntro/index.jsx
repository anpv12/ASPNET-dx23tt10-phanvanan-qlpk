import { useCallback } from "react";
import IntroControls from "./IntroControls.jsx";
import getIntroClassName from "./getIntroClassName.js";
import IntroLogoSequence from "./presentation/IntroLogoSequence.jsx";
import useIntroAudio from "./useIntroAudio.js";
import useIntroExit from "./useIntroExit.js";
import useIntroScrollLock from "./useIntroScrollLock.js";
import useIntroTimeline from "./useIntroTimeline.js";

export default function CinematicIntro() {
  const { closeIntro: requestCloseIntro, leaving, visible } = useIntroExit();
  const { audioStatus, stopIntroAudio, toggleIntroAudio } = useIntroAudio(visible);
  const closeIntro = useCallback(() => {
    stopIntroAudio();
    requestCloseIntro();
  }, [requestCloseIntro, stopIntroAudio]);
  const { phase, reducedMotion } = useIntroTimeline({ closeIntro, visible });
  useIntroScrollLock(visible);

  if (!visible) return null;

  return (
    <section className={getIntroClassName({ leaving, phase, reducedMotion })} aria-label="Sơn Tâm ở đây để lắng nghe">
      <IntroLogoSequence phase={phase} reducedMotion={reducedMotion} />
      <IntroControls audioStatus={audioStatus} onClose={closeIntro} onToggleAudio={toggleIntroAudio} />
    </section>
  );
}
