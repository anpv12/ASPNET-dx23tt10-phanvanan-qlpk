import { INTRO_AUDIO_SRC, INTRO_AUDIO_VOLUME } from "./constants.js";

export function createIntroAudioElement() {
  if (typeof Audio === "undefined") return null;

  const audio = new Audio(INTRO_AUDIO_SRC);
  audio.preload = "auto";
  audio.loop = true;
  audio.volume = INTRO_AUDIO_VOLUME;
  audio.muted = false;
  audio.load();

  return audio;
}

export function prepareIntroAudioPlayback(audio) {
  audio.muted = false;
  audio.volume = INTRO_AUDIO_VOLUME;

  if (audio.ended || (Number.isFinite(audio.duration) && audio.currentTime >= audio.duration - 0.2)) {
    audio.currentTime = 0;
  }
}

export function resetIntroAudioPlayback(audio) {
  try {
    audio.pause();
    audio.currentTime = 0;
  } catch {
    // Audio can be interrupted during page teardown.
  }
}
