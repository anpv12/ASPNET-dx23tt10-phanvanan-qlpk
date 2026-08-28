function isIntroSoundControlEvent(event) {
  return event.target?.closest?.(".cinematic-intro-sound");
}

export function addIntroAudioUnlockListeners(onUnlock) {
  function unlockAudio(event) {
    if (isIntroSoundControlEvent(event)) return;
    onUnlock();
  }

  window.addEventListener("pointerdown", unlockAudio, true);
  window.addEventListener("touchstart", unlockAudio, true);
  window.addEventListener("keydown", unlockAudio, true);

  return function removeIntroAudioUnlockListeners() {
    window.removeEventListener("pointerdown", unlockAudio, true);
    window.removeEventListener("touchstart", unlockAudio, true);
    window.removeEventListener("keydown", unlockAudio, true);
  };
}

export function getIntroAudioPlayStatus(isPlaying) {
  return isPlaying ? "playing" : "blocked";
}
