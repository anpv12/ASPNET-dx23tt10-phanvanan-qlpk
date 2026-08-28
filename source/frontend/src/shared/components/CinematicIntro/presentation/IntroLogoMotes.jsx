import { INTRO_LOGO_MOTES } from "./introLogoMotesData.js";

export default function IntroLogoMotes() {
  return (
    <div className="cinematic-intro-logo-motes" aria-hidden="true">
      {INTRO_LOGO_MOTES.map((mote) => (
        <span
          className={`intro-logo-mote intro-logo-mote--${mote.tone} intro-logo-mote--${mote.shape}`}
          key={mote.id}
          style={{
            "--mote-delay": mote.delay,
            "--mote-drift-x": mote.driftX,
            "--mote-drift-y": mote.driftY,
            "--mote-duration": mote.duration,
            "--mote-left": mote.left,
            "--mote-size": mote.size,
            "--mote-top": mote.top,
          }}
        />
      ))}
    </div>
  );
}
