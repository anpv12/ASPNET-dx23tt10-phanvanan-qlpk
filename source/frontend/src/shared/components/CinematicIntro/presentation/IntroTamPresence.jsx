export default function IntroTamPresence() {
  return (
    <svg className="cinematic-intro-tam-presence" viewBox="0 0 1040 520" aria-hidden="true" fill="none" stroke="none">
      <defs>
        <radialGradient id="introTamFieldGradient" cx="50%" cy="50%" r="54%">
          <stop offset="0" stopColor="#ffb56f" stopOpacity="0.5" />
          <stop offset="0.34" stopColor="#ff7b61" stopOpacity="0.24" />
          <stop offset="0.72" stopColor="#f25f54" stopOpacity="0.08" />
          <stop offset="1" stopColor="#f25f54" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="intro-tam-soft-field">
        <ellipse className="intro-tam-field intro-tam-field--wide" cx="520" cy="330" rx="172" ry="118" />
        <ellipse className="intro-tam-field intro-tam-field--inner" cx="520" cy="330" rx="86" ry="58" />
        <ellipse className="intro-tam-field intro-tam-field--breath" cx="520" cy="330" rx="54" ry="36" />
      </g>
    </svg>
  );
}
