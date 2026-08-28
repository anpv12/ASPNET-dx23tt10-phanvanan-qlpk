export async function playIntroAudio(audio, onBlocked) {
  try {
    await audio.play();
    return true;
  } catch (error) {
    if (import.meta.env.DEV && error?.name !== "NotAllowedError") {
      console.warn("Intro audio play was blocked", error?.name, error?.message);
    }

    onBlocked?.();
    return false;
  }
}
