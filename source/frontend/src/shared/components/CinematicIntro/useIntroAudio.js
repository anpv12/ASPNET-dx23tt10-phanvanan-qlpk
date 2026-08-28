import { useRef, useState } from "react";
import useIntroAudioAutoplay from "./useIntroAudioAutoplay.js";
import useIntroAudioControls from "./useIntroAudioControls.js";

export default function useIntroAudio(visible) {
  const [audioStatus, setAudioStatus] = useState("starting");
  const introAudioRef = useRef(null);

  const { stopIntroAudio, toggleIntroAudio } = useIntroAudioControls(introAudioRef, setAudioStatus);
  useIntroAudioAutoplay(visible, introAudioRef, setAudioStatus);

  return { audioStatus, stopIntroAudio, toggleIntroAudio };
}
