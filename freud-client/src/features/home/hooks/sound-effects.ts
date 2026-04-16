const TARGET_VOLUME = 0.4;
const POOL_SIZE = 3;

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
} as const;

type SfxKey = keyof typeof sfxConfig;

// Pre-allocate a small pool of Audio elements per sound so concurrent
// plays reuse existing nodes instead of creating orphaned clones
const pools: Record<SfxKey, HTMLAudioElement[]> = {} as any;
const cursors: Record<SfxKey, number> = {} as any;

for (const [key, src] of Object.entries(sfxConfig)) {
  const pool: HTMLAudioElement[] = [];
  for (let i = 0; i < POOL_SIZE; i++) {
    const audio = new Audio(src);
    audio.preload = "auto";

    // if (key !== "roomLeave") {
    audio.volume = TARGET_VOLUME;
    // }

    pool.push(audio);
  }

  pools[key as SfxKey] = pool;
  cursors[key as SfxKey] = 0;
}

const play = (cmd: SfxKey) => {
  const pool = pools[cmd];
  const index = cursors[cmd];
  const audio = pool[index];

  // Cycle to the next element in the pool
  cursors[cmd] = (index + 1) % POOL_SIZE;

  // Reset if a previous play is still going
  audio.currentTime = 0;

  audio.play().catch((err) => {
    // Silently swallow autoplay-policy blocks (apparently, all major browsers require
    // user interaction before any audio can play), but surface everything else
    if (err.name !== "NotAllowedError") {
      console.warn(`[sfx] failed to play "${cmd}":`, err);
    }
  });
};

const stop = (cmd: SfxKey) => {
  const pool = pools[cmd];
  const currentIndex = cursors[cmd];

  // Cycle to the previous element in the pool (to get the currently playing sfx)
  cursors[cmd] = (currentIndex - 1 + POOL_SIZE) % POOL_SIZE;

  const targetIndex = cursors[cmd];
  const currPlayingAudio = pool[targetIndex];

  // Stop the sfx and reset it to 0
  currPlayingAudio.currentTime = 0;
  currPlayingAudio.pause();
};

// Apparently, on iOS you can't play any audio programmatically
// without first implicitly granting permission for that audio
// (by user click). This is different from Chrome where any user
// click on the page implicitly grants permission for any audio to
// be played programmatically.
let unlocked = false;

const unlock = () => {
  if (unlocked) return;
  unlocked = true;

  for (const key of Object.keys(pools) as SfxKey[]) {
    for (const audio of pools[key]) {
      // Play + immediate pause registers the element as user-approved on iOS
      const originalVolume = audio.volume;

      audio.volume = 0;
      audio
        .play()
        .then(() => {
          audio.pause();
          audio.currentTime = 0;
          audio.volume = originalVolume;
        })
        .catch(() => {
          // If unlock fails, flip the flag back so we can retry on next gesture
          unlocked = false;
        });
    }
  }
};

export { unlock, play, stop };
