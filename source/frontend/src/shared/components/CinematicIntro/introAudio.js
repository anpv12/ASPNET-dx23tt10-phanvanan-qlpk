import { createIntroAudioElement, prepareIntroAudioPlayback, resetIntroAudioPlayback } from "./introAudioElement.js";
import { bindIntroAudioEvents } from "./introAudioEvents.js";
import { playIntroAudio } from "./introAudioPlayback.js";
import { createIntroAudioState } from "./introAudioState.js";

export function createLocalIntroAudio(onStatusChange) {
  const audio = createIntroAudioElement();
  if (!audio) return null;

  const state = createIntroAudioState(onStatusChange);
  const removeAudioEvents = bindIntroAudioEvents(audio, state);

  async function start() {
    if (state.isStopped()) return false;

    state.markStarting();
    prepareIntroAudioPlayback(audio);

    const didPlay = await playIntroAudio(audio, state.markBlocked);

    if (!didPlay) return false;

    state.handlePlaying();
    return true;
  }

  function mute() {
    state.markMuted();
    audio.pause();
  }

  async function unmute() {
    return start();
  }

  function stop() {
    state.markStopped();
    resetIntroAudioPlayback(audio);
    removeAudioEvents();
  }

  return {
    mute,
    start,
    stop,
    unmute,
    isRunning: state.isRunning,
  };
}
