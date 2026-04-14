import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";

const TARGET_VOLUME = 0.3;
const FADE_MS = 800;
const GAP_MS = 2000;

// For the gradual fade increment
const TICK_MS = 40;

interface MusicContextProps {
  resumeAudioLoop: () => Promise<void>;
  pauseAudio: () => void;
}

const MusicThemeContext = createContext<MusicContextProps | null>(null);

// Used for the persisting the state of the neoclassical music
// across different components (the "home page" and the "lobby/waiting room")
function MusicThemeProvider({
  src = "/audio/music/home-music.mp3",
  children,
}: {
  src?: string;
  children: ReactNode;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const timeoutsRef = useRef<number[]>([]);
  const intervalRef = useRef<number>(0);

  useEffect(() => {
    // Initially, set the audio to be "muted"
    const audioElement = new Audio(src);
    audioElement.volume = 0;
    audioRef.current = audioElement;

    return () => {
      pauseAudio();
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

  const resumeAudioLoop = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    const audioDurationMs = audio.duration * 1000;
    const fadeOutAt = audioDurationMs - FADE_MS;

    await audio.play();
    timeoutsRef.current.push(
      setTimeout(() => {
        fade(audio, 0);
      }, fadeOutAt),
    );
    timeoutsRef.current.push(
      setTimeout(resumeAudioLoop, audioDurationMs + GAP_MS),
    );

    // Only fade in when the audio volume is 0
    // if (audio.volume === 0) {
    fade(audio, TARGET_VOLUME);
    // }
  };

  const pauseAudio = () => {
    // Pause audio and clear all scheduled timeouts
    const audio = audioRef.current;
    audio?.pause();
    clearInterval(intervalRef.current);
    timeoutsRef.current.forEach(clearTimeout);
  };

  const value = { resumeAudioLoop, pauseAudio };

  return (
    <MusicThemeContext.Provider value={value}>
      {children}
    </MusicThemeContext.Provider>
  );
}

function useMusicTheme() {
  const ctx = useContext(MusicThemeContext);
  if (!ctx)
    throw new Error("useMusicTheme must be used within a MusicThemeProvider");

  return ctx;
}

export { useMusicTheme, MusicThemeProvider };
