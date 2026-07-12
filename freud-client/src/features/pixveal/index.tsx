import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import OnScreenKeyboard, { type KeyPress } from "./on-screen-keyboard";
import HowToPlay, { SEEN_KEY } from "./how-to-play";
import { WordBlanks } from "./word-blanks";

// The day's puzzle, fetched from a static per-date file the generator writes to
// freud-client/public/pixveal-puzzles/<date>.json. Client grades locally, so
// the answer ships too (see the "send everything" decision).
type Puzzle = {
  date: string;
  answer: string;
  wordLengths: number[]; // per-word letter counts, e.g. [3, 3] for "Big Ben"
  style: "pixel" | "blur";
  reveal_stages: string[]; // base64 frames, most-obscured → clearest
  image: string; // the clear reveal (a static /pixveal-images/… path)
  explanation: string;
  wiki: string;
};

// Pixveal is one-shot-per-day: whether you win or lose, that's the round. We
// persist the outcome keyed by date so a refresh can't buy a second attempt.
const RESULT_KEY = "pixveal:result";
const TRIES_LEFT_KEY = "pixveal:tries-left";
// Accounts don't exist yet — this just gauges demand. The flag dedupes per
// device so we don't re-ask (or double-count) someone who already said yes.
const INTEREST_KEY = "pixveal:account-interest";

const today = () => new Date().toISOString().slice(0, 10);

const WIN_SFX = "/audio/sfx/game-winner.mp3";
const LOSS_SFX = "/audio/sfx/fraud-reveal.mp3"; // the "you are a fraud" verdict

const SHARE_URL = "https://playfreud.com/pixveal";
const SHARE_TEXT = `I unmasked today's Pixveal image 🕵️ Think you can?`;

type Status = "playing" | "won" | "lost";

function playSfx(src: string) {
  const audio = new Audio(src);
  audio.volume = 0.7;
  audio.play().catch(() => {}); // ignore autoplay rejections
}

// A reveal frame arrives as raw base64. Detect JPEG vs PNG from the base64
// magic prefix; pass through anything that's already a URL / data-URI.
function stageSrc(s: string): string {
  if (s.startsWith("data:") || s.startsWith("http") || s.startsWith("/"))
    return s;
  const mime = s.startsWith("/9j/") ? "image/jpeg" : "image/png";
  return `data:${mime};base64,${s}`;
}

// Live "Next puzzle in Xh Ym Zs" countdown to the next UTC midnight — matches
// the puzzle rollover, which is keyed on today() (toISOString → UTC), so every
// player worldwide sees the same target instant.
function useNextPuzzleCountdown(enabled: boolean) {
  const [label, setLabel] = useState("");
  useEffect(() => {
    if (!enabled) return;

    const tick = () => {
      const now = new Date();
      const midnight = new Date(now);
      midnight.setUTCHours(24, 0, 0, 0);
      const diff = midnight.getTime() - now.getTime();
      const h = Math.floor(diff / 3.6e6);
      const m = Math.floor((diff % 3.6e6) / 6e4);
      const s = Math.floor((diff % 6e4) / 1e3);
      setLabel(`${h}h ${m}m ${s}s`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [enabled]);

  return label;
}

// Outer shell: fetch today's puzzle, then hand a guaranteed-present puzzle to
// the game so all its derived state can assume the data exists.
export default function Pixveal() {
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    // Static, same-origin file — served by Vite (dev) and Express (prod).
    fetch(`/pixveal-puzzles/${today()}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status}`);
        return r.json();
      })
      .then((data: Puzzle) => !cancelled && setPuzzle(data))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, []);

  if (failed)
    return (
      <Splash>
        <span className="text-xl md:text-2xl">No Puzzle Today :(</span>
        <br />{" "}
        <span className="text-lg md:text-xl">
          Check back soon, a fresh one is on the way.
        </span>
      </Splash>
    );
  if (!puzzle) return <Splash>Loading today's puzzle…</Splash>;
  return <PixvealGame puzzle={puzzle} />;
}

function Splash({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-background px-6 text-center text-text-secondary">
      <img
        src="/freud-logo.png"
        alt=""
        className="size-16"
        style={{ animation: "logo-float 2.2s ease-in-out infinite" }}
      />
      <div>{children}</div>
    </div>
  );
}

function PixvealGame({ puzzle }: { puzzle: Puzzle }) {
  const { answer, wordLengths, reveal_stages, image, explanation, wiki } =
    puzzle;

  // Tries track the reveal stages one-to-one: each failed guess sharpens the
  // image by one frame, so the tally is however many frames the day has.
  const MAX_TRIES = Math.max(1, reveal_stages.length);

  // Spaceless, upper-cased answer for grading + rendering the revealed word.
  // Stable while the puzzle is (it never changes for a mounted game).
  const answerLetters = useMemo(
    () => Array.from(answer.replace(/\s+/g, "").toUpperCase()),
    [answer],
  );
  const totalLetters = answerLetters.length;

  const [guess, setGuess] = useState<string[]>([]);
  const [wrongFlash, setWrongFlash] = useState(false);
  const [showHelp, setShowHelp] = useState(
    () => !localStorage.getItem(SEEN_KEY),
  );
  const [copied, setCopied] = useState(false);
  const [interested, setInterested] = useState(
    () => !!localStorage.getItem(INTEREST_KEY),
  );
  const guessRef = useRef(guess);

  const triesLeftInitializer = () => {
    try {
      const t = JSON.parse(localStorage.getItem(TRIES_LEFT_KEY) ?? "null");
      if (
        t.date === today() &&
        typeof t.tries === "number" &&
        t.tries >= 0 &&
        t.tries < MAX_TRIES
      )
        return t.tries as number;
    } catch {}
    return MAX_TRIES;
  };

  const statusInitializer = (): Status => {
    try {
      const s = JSON.parse(localStorage.getItem(RESULT_KEY) ?? "null");
      if (s?.date === today()) return s.result as "won" | "lost";
    } catch {}
    return "playing";
  };

  const [triesLeft, setTriesLeft] = useState(triesLeftInitializer);
  const [status, setStatus] = useState<Status>(statusInitializer);

  const revealed = status !== "playing";
  // Gated on `revealed`: no interval (and no per-second re-render) during play.
  const countdown = useNextPuzzleCountdown(revealed);

  // One stage sharper per used try; clamp so we never index past the last frame.
  const stageIndex = Math.min(reveal_stages.length - 1, MAX_TRIES - triesLeft);

  // Report the outcome to analytics once, when the round locks (during failure or success)
  const reportedRef = useRef(status !== "playing");
  useEffect(() => {
    if (status === "playing" || reportedRef.current) return;
    reportedRef.current = true;
    const baseUrl = import.meta.env.DEV
      ? import.meta.env.VITE_FREUD_API_URL
      : "";
    fetch(`${baseUrl}/api/pixveal/event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: puzzle.date,
        result: status,
        triesUsed: MAX_TRIES - triesLeft,
      }),
    }).catch(() => {});
  }, [status, triesLeft, puzzle.date, MAX_TRIES]);

  const dismissHelp = () => {
    localStorage.setItem(SEEN_KEY, "1");
    setShowHelp(false);
  };

  // Lock the outcome for the day and play its one-time sting. Called at the
  // moment of the win/loss (inside the Enter gesture, so audio isn't blocked).
  const finish = (result: "won" | "lost") => {
    setStatus(result);
    localStorage.setItem(RESULT_KEY, JSON.stringify({ date: today(), result }));
    playSfx(result === "won" ? WIN_SFX : LOSS_SFX);
  };

  const handleKey = useCallback(
    (key: KeyPress) => {
      if (status !== "playing") return;

      if (key === "ENTER") {
        // Read the freshest guess via a ref so this callback stays frozen and
        // the physical-keyboard listener isn't re-bound every keystroke.
        const currGuess = guessRef.current;
        if (currGuess.length !== totalLetters) return; // incomplete -> ignore
        setGuess([]);

        if (currGuess.join("") === answerLetters.join("")) {
          finish("won");
          localStorage.removeItem(TRIES_LEFT_KEY);
          return;
        }

        setWrongFlash(true);
        setTriesLeft((t) => {
          const tries = t - 1;
          if (tries < 0) return t;
          localStorage.setItem(
            TRIES_LEFT_KEY,
            JSON.stringify({ date: today(), tries }),
          );
          if (tries === 0) finish("lost");
          return tries;
        });
        return;
      }

      if (key === "DEL") {
        setGuess((prev) => prev.slice(0, -1));
        return;
      }

      // A letter — append until every blank is full.
      setGuess((prev) => (prev.length < totalLetters ? [...prev, key] : prev));
    },
    [status, answerLetters, totalLetters],
  );

  // "Sharpen": spend a try to advance one reveal stage without guessing
  const sharpen = () => {
    if (status !== "playing") return;
    setTriesLeft((t) => {
      if (t <= 1) return t;
      const tries = t - 1;
      localStorage.setItem(
        TRIES_LEFT_KEY,
        JSON.stringify({ date: today(), tries }),
      );
      return tries;
    });
  };

  // Physical keyboard is a convenience on desktop; the on-screen keyboard is
  // still the source of truth and works entirely on its own.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") handleKey("ENTER");
      else if (e.key === "Backspace") handleKey("DEL");
      else if (/^[a-zA-Z]$/.test(e.key)) handleKey(e.key.toUpperCase());
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleKey]);

  // Keep guessRef in step with guess.
  useEffect(() => {
    guessRef.current = guess;
  }, [guess]);

  // Clear the wrong-guess flash shortly after it fires.
  useEffect(() => {
    if (!wrongFlash) return;
    const id = setTimeout(() => setWrongFlash(false), 500);
    return () => clearTimeout(id);
  }, [wrongFlash]);

  // Record that this visitor would want an account. Optimistic: we thank them
  // immediately and persist the flag.
  // TODO: Hook up the endpoint for the account interest
  const registerInterest = async () => {
    setInterested(true);
    localStorage.setItem(INTEREST_KEY, "1");
    try {
      const baseUrl = import.meta.env.DEV
        ? import.meta.env.VITE_FREUD_API_URL
        : "";
      await fetch(`${baseUrl}/api/pixveal/account-interest`, {
        method: "POST",
      });
    } catch {
      /* demand-signal only — they've already been thanked */
    }
  };

  const shareResult = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ text: SHARE_TEXT, url: SHARE_URL });
      } else {
        await navigator.clipboard.writeText(`${SHARE_TEXT} ${SHARE_URL}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") console.error(err);
    }
  };

  return (
    <div className="flex h-full w-full flex-col items-center bg-background px-3 py-4 text-text-primary overflow-scroll">
      {/* Navbar — Pixveal wordmark left, help + funnel back to Freud right */}
      <nav className="mb-6 md:mb-2 flex w-full max-w-5xl items-center justify-between">
        <span className="flex items-center gap-2">
          <img
            src="/pixveal-logo.png"
            alt=""
            className="h-7 w-auto md:h-8"
          />
          <span className="text-lg font-ps2p md:text-xl">Pixveal</span>
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHelp(true)}
            aria-label="How to play"
            className="flex h-8 w-8 cursor-pointer items-center justify-center bg-surface text-sm r-pixel-border hover:bg-surface/70 md:h-9 md:w-9 md:text-base"
          >
            ?
          </button>
          <a
            href="/"
            className="cursor-pointer bg-accent px-3 py-1.5 text-base text-black r-pixel-border md:text-xl"
          >
            Play Freud →
          </a>
        </div>
      </nav>

      {/* Hero */}
      {/* <header className="mb-6 max-w-xl space-y-2 text-center">
        <h1 className="text-[10px] leading-relaxed font-ps2p md:text-xs">
          Guess the word in{" "}
          <span className="text-accent">{MAX_TRIES} tries.</span>
        </h1>
        <p className="text-base leading-tight text-text-secondary md:text-xl">
          The daily image-reveal engine behind Freud.
        </p>
      </header> */}

      <main className="flex w-full max-w-lg flex-col items-center gap-4">
        {/* Word blanks — sit above the image; grouped per word to keep spaces */}
        <div className={wrongFlash ? "animate-[shake_0.4s]" : ""}>
          <WordBlanks
            segments={wordLengths}
            guess={guess}
            answerLetters={answerLetters}
            revealed={revealed}
            status={status}
          />
        </div>

        {/* Image slot — the current reveal stage while playing; the clear image
            once the round is locked. Frames are already pixelated/blurred by
            the server. */}
        <div className="relative aspect-square w-full max-w-60 overflow-hidden bg-surface pixelated-border md:max-w-xs">
          <img
            key={revealed ? "clear" : `stage-${stageIndex}`}
            src={revealed ? image : stageSrc(reveal_stages[stageIndex])}
            alt={revealed ? answer : "Hidden puzzle image"}
            className="h-full w-full object-cover"
            style={{ animation: "fade-in 0.4s ease-out" }}
          />
        </div>

        {/* Tries indicator + keyboard while playing; end card once locked */}
        {status === "playing" ? (
          <>
            <div className="space-y-1.5">
              <div className="flex h-6 items-center gap-2 text-lg md:text-xl">
                <span className="text-text-secondary">Tries left:</span>
                <span className="flex gap-1">
                  {Array.from({ length: MAX_TRIES }, (_, i) => (
                    <span
                      key={i}
                      className={`h-3 w-3 ${
                        i < triesLeft ? "bg-accent" : "bg-surface"
                      }`}
                    />
                  ))}
                </span>
              </div>
              <button
                type="button"
                onClick={sharpen}
                disabled={triesLeft <= 1}
                title="Reveal a bit more of the image, at the cost of one try"
                className="cursor-pointer bg-surface px-3 py-1.5 text-sm text-text-primary r-pixel-border hover:bg-surface/70 disabled:cursor-not-allowed disabled:opacity-40 md:text-base"
              >
                {triesLeft <= 1
                  ? "No more hints"
                  : "Sharpen Image · Costs 1 try"}
              </button>
            </div>
            <OnScreenKeyboard onKey={handleKey} />
          </>
        ) : status === "won" ? (
          <EndCard
            title="Congratulations!"
            titleClass="text-success"
            body="You unmasked today's image."
            explanation={explanation}
            wiki={wiki}
            countdown={countdown}
          >
            <button
              type="button"
              onClick={shareResult}
              className="w-full cursor-pointer bg-accent py-2.5 text-base text-black r-pixel-border md:text-lg"
            >
              {copied ? "Copied!" : "Share your win"}
            </button>
            {/* Demand signal — accounts don't exist yet; we just gauge interest. */}
            {interested ? (
              <p className="text-sm leading-snug text-success md:text-base">
                Thanks! You'll be notified the moment account registration
                lands!
              </p>
            ) : (
              <>
                <p className="text-sm leading-snug text-text-secondary md:text-base">
                  Accounts aren't a thing yet, but would you want one to track
                  your streak and earn badges?
                </p>
                <button
                  type="button"
                  onClick={registerInterest}
                  className="w-full cursor-pointer bg-surface py-2 text-sm text-text-primary r-pixel-border md:text-base"
                >
                  Yes, I'd want that →
                </button>
              </>
            )}
          </EndCard>
        ) : (
          <EndCard
            title="Uh oh — Fraud Alert"
            titleClass="text-failure"
            body={`The word was "${answer}". That one was a stumper — a fresh image drops tomorrow, so come redeem yourself.`}
            explanation={explanation}
            wiki={wiki}
            countdown={countdown}
          >
            <></>
            {/* <button
              type="button"
              onClick={() => playSfx(LOSS_SFX)}
              className="w-full cursor-pointer bg-surface py-2 text-sm text-text-primary r-pixel-border md:text-base"
            >
              🔊 Replay the verdict
            </button> */}
          </EndCard>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto w-full max-w-5xl pt-3 text-center text-sm text-text-secondary-2 md:text-base">
        Powered by Freud ·{" "}
        <a href="/" className="text-text-secondary underline">
          playfreud.com
        </a>
      </footer>

      {showHelp && <HowToPlay onClose={dismissHelp} />}
    </div>
  );
}

function EndCard({
  title,
  titleClass,
  body,
  explanation,
  wiki,
  countdown,
  children,
}: {
  title: string;
  titleClass: string;
  body: string;
  explanation: string;
  wiki: string;
  countdown: string;
  children: React.ReactNode;
}) {
  return (
    <div className="w-full max-w-sm space-y-3 bg-surface/40 p-5 text-center r-pixel-border">
      <h2
        className={`text-xs leading-relaxed font-ps2p md:text-sm ${titleClass}`}
      >
        {title}
      </h2>
      <p className="text-base leading-tight text-text-secondary md:text-lg">
        {body}
      </p>
      {children}
      {/* Learn-something-each-day blurb + source */}
      <p className="text-sm leading-snug text-text-secondary-2 md:text-base">
        {explanation}{" "}
        <a
          href={wiki}
          target="_blank"
          rel="noreferrer"
          className="text-accent underline"
        >
          Learn more →
        </a>
      </p>
      <p className="pt-1 text-sm text-text-secondary-2 md:text-base">
        Next puzzle in {countdown}
      </p>
    </div>
  );
}
