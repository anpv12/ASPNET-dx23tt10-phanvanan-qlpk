export function createIntroAudioState(onStatusChange) {
  let stopped = false;
  let muted = false;
  let playing = false;

  function handlePlaying() {
    if (stopped) return;
    muted = false;
    playing = true;
    onStatusChange?.("playing");
  }

  function handlePause() {
    if (stopped) return;
    playing = false;
    onStatusChange?.(muted ? "muted" : "blocked");
  }

  function handleError() {
    if (stopped) return;
    playing = false;
    onStatusChange?.("unsupported");
  }

  return {
    handleError,
    handlePause,
    handlePlaying,
    isRunning: () => playing && !muted,
    isStopped: () => stopped,
    markBlocked: () => {
      playing = false;
      onStatusChange?.("blocked");
    },
    markMuted: () => {
      muted = true;
      playing = false;
      onStatusChange?.("muted");
    },
    markStarting: () => {
      muted = false;
    },
    markStopped: () => {
      stopped = true;
      playing = false;
    },
  };
}
