const TARGET_VOLUME = 0.8;

const sfxConfig = {
  correct: "/audio/sfx/correct-answer.mp3",
  wrong: "/audio/sfx/wrong-answer.mp3",
  roomJoin: "/audio/sfx/room-join.mp3",
  roomLeave: "/audio/sfx/room-leave.mp3",
  chatNotification: "/audio/sfx/chat-notification.mp3",
  fraudReveal: "/audio/sfx/fraud-reveal.mp3",
  roundTransition: "/audio/sfx/round-transition.mp3",
  tickTock: "/audio/sfx/tick-tock.mp3",
  warning: "/audio/sfx/warning-effect.mp3",
  gameWinner: "/audio/sfx/game-winner.mp3",
  answerReveal: "/audio/sfx/answer-reveal.mp3",
  gameLoser: "/audio/sfx/game-loser.mp3",
  optionClick: "/audio/sfx/option-click.mp3",
} as const;

type SfxKey = keyof typeof sfxConfig;

const ctx = new AudioContext();

// Master gain node
const masterGain = ctx.createGain();
masterGain.gain.value = TARGET_VOLUME;
masterGain.connect(ctx.destination);

// Decoded buffers
const buffers: Partial<Record<SfxKey, AudioBuffer>> = {};

// Track active sources
const activeSources: Partial<Record<SfxKey, AudioBufferSourceNode>> = {};

// Fetch and decode all sounds upfront
async function loadAll() {
  const entries = Object.entries(sfxConfig) as [SfxKey, string][];
  await Promise.all(
    entries.map(async ([key, url]) => {
      try {
        const res = await fetch(url);
        const arrayBuff = await res.arrayBuffer();
        buffers[key] = await ctx.decodeAudioData(arrayBuff);
      } catch (err) {
        console.warn(`[sfx] failed to load "${key}":`, err);
      }
    }),
  );
}

loadAll();

const play = (
  cmd: SfxKey,
  { shouldTrack }: { shouldTrack: boolean } = { shouldTrack: false },
) => {
  const buffer = buffers[cmd];
  if (!buffer) return;

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(masterGain);
  source.onended = () => {
    if (activeSources[cmd] === source) {
      delete activeSources[cmd];
    }
  };

  source.start(0);

  // Only track the node if it's something you wish to pause later
  if (shouldTrack) {
    activeSources[cmd] = source;
  }
};

const stop = (cmd: SfxKey) => {
  activeSources[cmd]?.stop();
  delete activeSources[cmd];
};

// Basically make the audio context "active" on gesture
const unlock = () => {
  if (ctx.state === "suspended") {
    ctx.resume();
  }
};

export { play, stop, unlock };
