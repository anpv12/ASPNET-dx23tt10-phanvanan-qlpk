import { INTRO_IDENTITY } from "./introLogoCopy.js";

export default function IntroIdentity() {
  return (
    <div className="cinematic-intro-identity" aria-live="polite">
      <p>{INTRO_IDENTITY.kicker}</p>
      <h1>{INTRO_IDENTITY.title}</h1>
      <strong>{INTRO_IDENTITY.slogan}</strong>
    </div>
  );
}
