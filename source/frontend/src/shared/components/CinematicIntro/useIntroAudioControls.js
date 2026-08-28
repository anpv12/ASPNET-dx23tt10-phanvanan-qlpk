import { useCallback } from "react";
import { getIntroAudioPlayStatus } from "./introAudioUnlock.js";

export default function useIntroAudioControls(introAudioRef, setAudioStatus) {
  const stopIntroAudio = useCallback(() => {
    introAudioRef.current?.stop();
    introAudioRef.current = null;
    setAudioStatus("stopped");
  }, [introAudioRef, setAudioStatus]);

  const toggleIntroAudio = useCallback(() => {
    const audio = introAudioRef.current;

    if (!audio) return;

    if (audio.isRunning()) {
      audio.mute();
      setAudioStatus("muted");
      return;
    }

    setAudioStatus("starting");
    void audio.unmute().then((isPlaying) => {
      setAudioStatus(getIntroAudioPlayStatus(isPlaying));
    });
  }, [introAudioRef, setAudioStatus]);

  return { stopIntroAudio, toggleIntroAudio };
}
