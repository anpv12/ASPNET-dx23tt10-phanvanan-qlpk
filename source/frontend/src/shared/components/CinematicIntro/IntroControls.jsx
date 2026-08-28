export default function IntroControls({ audioStatus, onClose, onToggleAudio }) {
  return (
    <div className="cinematic-intro-controls">
      {audioStatus !== "unsupported" ? (
        <button
          className={`cinematic-intro-sound${audioStatus === "playing" ? " is-on" : " is-off"}`}
          type="button"
          onClick={onToggleAudio}
          aria-label={audioStatus === "playing" ? "Tắt nhạc intro" : "Bật nhạc intro"}
          aria-pressed={audioStatus === "playing"}
          title={audioStatus === "playing" ? "Tắt nhạc intro" : "Bật nhạc intro"}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5.8 15.7c1.8-2.4 3.8-3.7 6.2-3.7s4.4 1.3 6.2 3.7" />
            <path d="M8.2 12.7c1.1-1.2 2.4-1.8 3.8-1.8s2.7.6 3.8 1.8" />
            <path d="M11.8 10.9V5.3l5.4-1.1v5.5" />
            <circle cx="9.8" cy="16.8" r="2" />
            <circle cx="15.2" cy="15.5" r="2" />
          </svg>
          <span>{audioStatus === "playing" ? "Tắt nhạc" : "Bật nhạc"}</span>
        </button>
      ) : null}
      <button className="cinematic-intro-ghost" type="button" onClick={onClose}>
        Bỏ qua
      </button>
    </div>
  );
}
