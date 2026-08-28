import { useEffect } from "react";
import { createLocalIntroAudio } from "./introAudio.js";
import { addIntroAudioUnlockListeners, getIntroAudioPlayStatus } from "./introAudioUnlock.js";

export default function useIntroAudioAutoplay(visible, introAudioRef, setAudioStatus) {
  useEffect(() => {
    if (!visible) return undefined;

    const audio = createLocalIntroAudio(setAudioStatus);

    if (!audio) {
      setAudioStatus("unsupported");
      return undefined;
    }

    let disposed = false;
    let removeUnlockListeners = () => {};
    introAudioRef.current = audio;

    const attemptStart = () => {
      const currentAudio = introAudioRef.current;

      if (!currentAudio) return;

      setAudioStatus("starting");
      void currentAudio.start().then((isPlaying) => {
        if (disposed) return;
        setAudioStatus(getIntroAudioPlayStatus(isPlaying));

        if (isPlaying) {
          removeUnlockListeners();
        }
      });
    };

    removeUnlockListeners = addIntroAudioUnlockListeners(attemptStart);
    attemptStart();

    return () => {
      disposed = true;
      removeUnlockListeners();
      introAudioRef.current?.stop();
      introAudioRef.current = null;
    };
  }, [visible, introAudioRef, setAudioStatus]);
}
