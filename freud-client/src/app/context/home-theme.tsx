import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";

const TARGET_VOLUME = 0.2;
const FADE_S = 0.8;
const GAP_S = 1;

interface MusicContextProps {
  resumeAudioLoop: () => void;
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
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const bufferRef = useRef<AudioBuffer | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const timeoutRef = useRef<number>(0);
  const isPlayingRef = useRef(false);

  useEffect(() => {
    const audioCtx = new AudioContext();
    const audioGain = audioCtx.createGain();
    audioGain.gain.value = 0;
    audioGain.connect(audioCtx.destination);

    ctxRef.current = audioCtx;
    gainRef.current = audioGain;

    // Fetch and decode the track once
    fetch(src)
      .then((res) => res.arrayBuffer())
      .then((buff) => audioCtx.decodeAudioData(buff))
      .then((decoded) => (bufferRef.current = decoded))
      .catch((err) => console.warn("[theme music] failed to load:", err));

    return () => {
      pauseAudio();
      audioCtx.close();
    };
  }, []);

  const playOnce = () => {
    const audioCtx = ctxRef.current;
    const audioGain = gainRef.current;
    const buffer = bufferRef.current;

    if (!audioCtx || !audioGain || !buffer || !isPlayingRef.current) return;

    // Resume context if browser suspended it (most browsers require user interaction)
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    const source = audioCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(audioGain);
    sourceRef.current = source;

    const duration = buffer.duration;
    const now = audioCtx.currentTime;

    // Fade in
    audioGain.gain.cancelScheduledValues(now);
    audioGain.gain.setValueAtTime(0, now);
    audioGain.gain.linearRampToValueAtTime(TARGET_VOLUME, now + FADE_S);

    // Fade out before the track ens
    const fadeOut = now + duration - FADE_S;
    audioGain.gain.setValueAtTime(TARGET_VOLUME, fadeOut);
    audioGain.gain.linearRampToValueAtTime(0, fadeOut + FADE_S);

    source.start(0);

    // Schedule the next loop after the track finishes
    timeoutRef.current = setTimeout(playOnce, (duration + GAP_S) * 1000);
  };

  const resumeAudioLoop = () => {
    if (isPlayingRef.current) return;
    isPlayingRef.current = true;
    playOnce();
  };

  const pauseAudio = () => {
    isPlayingRef.current = false;
    clearTimeout(timeoutRef.current);

    const audioGain = gainRef.current;
    const audioCtx = ctxRef.current;
    if (audioGain && audioCtx) {
      // Quick fade out rather than abrupt stop
      const now = audioCtx.currentTime;
      audioGain.gain.cancelScheduledValues(now);
      audioGain.gain.setValueAtTime(audioGain.gain.value, now);
      audioGain.gain.linearRampToValueAtTime(0, now + 0.1);

      // Stop the source after the mini-fade
      setTimeout(() => {
        sourceRef.current?.stop();
        sourceRef.current = null;
      }, 150);
    }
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
