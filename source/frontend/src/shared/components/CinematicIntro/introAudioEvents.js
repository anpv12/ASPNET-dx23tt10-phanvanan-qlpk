export function bindIntroAudioEvents(audio, state) {
  audio.addEventListener("playing", state.handlePlaying);
  audio.addEventListener("pause", state.handlePause);
  audio.addEventListener("error", state.handleError);

  return function removeIntroAudioEvents() {
    audio.removeEventListener("playing", state.handlePlaying);
    audio.removeEventListener("pause", state.handlePause);
    audio.removeEventListener("error", state.handleError);
  };
}
