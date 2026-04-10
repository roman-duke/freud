import { useEffect, useRef } from "react";

const TARGET_VOLUME = 0.4;
const FADE_MS = 800;
const GAP_MS = 5000;

// For the gradual fade increment
const TICK_MS = 40;

function useHomeMusicTheme(src = "/audio/music/home-music.mp3") {
  const audioRef = useRef<HTMLAudioElement>(null);
  const timeoutsRef = useRef<number[]>([]);
  const intervalRef = useRef<number>(0);

  useEffect(() => {
    const audioElement = new Audio(src);
    audioRef.current = audioElement;

    return () => {
      // Pause any existing audio
      audioRef.current?.pause();

      // Clear all scheduled runs
      clearInterval(intervalRef.current);
      timeoutsRef.current.forEach(clearTimeout);
    };
  }, []);

  const fade = (audio: HTMLAudioElement, targetVolume: number) => {
    // Incremental volume to be added to the audio during each
    // cycle for the fade
    const stepVol = ((targetVolume - audio.volume) * TICK_MS) / FADE_MS;
    const intervalId = setInterval(() => {
      const next = audio.volume + stepVol;

      if (
        (stepVol > 0 && next >= targetVolume) ||
        (stepVol < 0 && next <= targetVolume)
      ) {
        audio.volume = targetVolume;
        clearInterval(intervalId);
      } else {
        audio.volume = next;
      }
    }, TICK_MS);

    intervalRef.current = intervalId;
  };

  const playAudioLoop = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0;
    audio.currentTime;
    await audio.play();
    fade(audio, TARGET_VOLUME);

    const audioDurationMs = audio.duration * 1000;
    const fadeOutAt = audioDurationMs - FADE_MS;
    timeoutsRef.current.push(
      setTimeout(() => {
        fade(audio, 0);
      }, fadeOutAt),
    );
    timeoutsRef.current.push(
      setTimeout(playAudioLoop, audioDurationMs + GAP_MS),
    );
  };

  return {
    playAudioLoop,
  };
}

export { useHomeMusicTheme };
