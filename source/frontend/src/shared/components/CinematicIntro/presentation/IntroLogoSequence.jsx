import { INTRO_LOGO_LINES } from "./introLogoCopy.js";
import IntroIdentity from "./IntroIdentity.jsx";
import IntroLetterLine from "./IntroLetterLine.jsx";
import IntroLogoMotes from "./IntroLogoMotes.jsx";
import IntroMountainMark from "./IntroMountainMark.jsx";
import IntroTamPresence from "./IntroTamPresence.jsx";

export default function IntroLogoSequence({ phase, reducedMotion }) {
  return (
    <div className="cinematic-intro-logo-sequence" aria-label="Dừng lại. Lắng nghe. Được hiểu.">
      <div className="cinematic-intro-logo-stage" aria-hidden="true">
        <IntroLogoMotes />
        <IntroMountainMark phase={phase} reducedMotion={reducedMotion} />
        <IntroTamPresence />
        {INTRO_LOGO_LINES.map((line) => (
          <IntroLetterLine
            className={`cinematic-intro-script-line cinematic-intro-script-line--${line.anchor}`}
            key={line.anchor}
            text={line.text}
          />
        ))}
      </div>
      <IntroIdentity />
    </div>
  );
}
