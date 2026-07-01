import { useEffect, useState } from "react";
import Next from "@/assets/icons/next.png";
import Link from "@/assets/icons/link.png";
import { useChat } from "@/app/context/chat-context";
import { useRoom } from "@/app/context/room-context";
import { usePlayers } from "@/app/context/player-context";
import { useWS } from "@/app/context/socket-context";
import { play } from "@/features/home/hooks/sound-effects";
import { multiPlayerReminderBank } from "@/lib";
import { NotificationModal } from "@/components/ui/notification-modal";

const CATEGORIES = [
  "Math",
  "Science",
  "History",
  "Geography",
  "Sports",
  "Entertainment",
  "Food & Drink",
  "Animals & Nature",
  "Pop Culture",
  "Art",
  // Brain Teasers (rebus, Raven's matrices, etc.) — uncomment once questions are seeded
  // "Brain Teasers",
] as const;

const FORMATS = [
  { value: "text", label: "Text" },
  { value: "image", label: "Image" },
  { value: "reveal", label: "Reveal" },
  // { value: "rebus", label: "Puzzles" },
] as const;

const DIFFICULTIES = ["EASY", "MEDIUM", "HARD", "HEALTHY MIX"] as const;
const QUESTION_COUNTS = [5, 10, 15, 20] as const;

type Difficulty = (typeof DIFFICULTIES)[number];
type Format = (typeof FORMATS)[number]["value"];

export function GeneralTriviaSetup() {
  const { send, subscribe } = useWS();
  const { roomCode, setRoomState } = useRoom();
  const { setMessages, copyRoomLink } = useChat();
  const { roomPlayers } = usePlayers();

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedFormats, setSelectedFormats] = useState<Format[]>([]);
  const [difficulty, setDifficulty] = useState<Difficulty>("HEALTHY MIX");
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canStart =
    selectedCategories.length > 0 && selectedFormats.length > 0 && !loading;

  const toggleCategory = (category: string) => {
    play("optionClick");
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category],
    );
  };

  const toggleFormat = (format: Format) => {
    play("optionClick");
    setSelectedFormats((prev) =>
      prev.includes(format)
        ? prev.filter((f) => f !== format)
        : [...prev, format],
    );
  };

  const startGame = () => {
    if (canStart && roomPlayers.length >= 2) {
      // TODO: Send config to server and start game
      // For now, this will send a startGame message
      // once the server-side general trivia is wired up
      setError(null);
      setLoading(true);
      send({
        type: "game",
        body: {
          type: "configGeneralTrivia",
          payload: {
            roomId: roomCode,
            categories: selectedCategories,
            formats: selectedFormats,
            difficulty: difficulty === "HEALTHY MIX" ? "MIX" : difficulty,
            totalQuestions: questionCount,
          },
        },
      });

      return;
    }

    if (roomPlayers.length < 2) {
      const message =
        multiPlayerReminderBank[
          Math.floor(Math.random() * multiPlayerReminderBank.length)
        ];
      setMessages((prev) => {
        const newMessage = {
          type: "multiplayerReminder",
          msg: message,
        } as const;
        return [...prev, newMessage];
      });
    }
  };

  useEffect(() => {
    return subscribe((data) => {
      // For now, rounds are automatic by default
      // Perhaps we should also guard this to prevent non-hosts from
      // triggering a round start. Right now, the guarding is implicit
      // given that only hosts would receive this event because they are
      // the only ones that can create questions.
      if (data.type === "questionsCreated") {
        send({
          type: "game",
          body: {
            type: "startGame",
            payload: {
              roomId: roomCode,
            },
          },
        });
      }

      // zero-guard: the selection matched no questions — let the host adjust
      if (data.type === "triviaConfigError") {
        setLoading(false);
        setError(data.payload.message);
      }
    });
  }, [subscribe]);

  return (
    <div className="game-setup flex flex-col min-h-0">
      <div className="p-3.5">
        <button
          onClick={() => setRoomState("setup")}
          className="mb-1.5 flex items-center gap-x-1 cursor-pointer text-text-secondary"
        >
          <img src={Next} className="size-4 rotate-180" />
          Back
        </button>
        <h2 className="text-2xl leading-4">General Trivia</h2>
        <span className="text-text-secondary font-bold">
          Pick your categories, difficulty, and number of rounds.
        </span>
      </div>

      <div className="flex-1 overflow-y-auto [scrollbar-width:none] px-3 space-y-5 mt-3">
        {/* Categories */}
        <div>
          <h3 className="text-text-secondary-2 mb-2">
            Categories ({selectedCategories.length} selected)
          </h3>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((category) => {
              const isSelected = selectedCategories.includes(category);
              return (
                <div
                  key={category}
                  onClick={() => toggleCategory(category)}
                  className={`px-3 py-1 border cursor-pointer text-lg ${
                    isSelected
                      ? "border-accent shadow-[3px_3px_0px_#FF6B35] text-accent"
                      : "shadow-[3px_3px_0px_black]"
                  }`}
                >
                  {category}
                </div>
              );
            })}
          </div>
        </div>

        {/* Formats */}
        <div>
          <h3 className="text-text-secondary-2 mb-2">
            Formats ({selectedFormats.length} selected)
          </h3>
          <div className="flex flex-wrap gap-2">
            {FORMATS.map(({ value, label }) => {
              const isSelected = selectedFormats.includes(value);
              return (
                <div
                  key={value}
                  onClick={() => toggleFormat(value)}
                  className={`px-3 py-1 border cursor-pointer text-lg ${
                    isSelected
                      ? "border-accent shadow-[3px_3px_0px_#FF6B35] text-accent"
                      : "shadow-[3px_3px_0px_black]"
                  }`}
                >
                  {label}
                </div>
              );
            })}
          </div>
        </div>

        {/* Difficulty */}
        <div>
          <h3 className="text-text-secondary-2 mb-2">Difficulty</h3>
          <div className="flex gap-2.5">
            {DIFFICULTIES.map((d) => (
              <label key={d} className="flex items-center gap-x-1 text-lg">
                <input
                  type="checkbox"
                  checked={difficulty === d}
                  onChange={() => setDifficulty(d)}
                />
                {d[0] + d.slice(1).toLowerCase()}
              </label>
            ))}
          </div>
        </div>

        {/* Question Count */}
        <div>
          <h3 className="text-text-secondary-2 mb-2">Number of Questions</h3>
          <div className="flex gap-2.5 pb-1">
            {QUESTION_COUNTS.map((count) => (
              <div
                key={count}
                onClick={() => {
                  setQuestionCount(count);
                  play("optionClick");
                }}
                className={`px-4 py-1 border cursor-pointer text-lg ${
                  questionCount === count
                    ? "border-accent shadow-[3px_3px_0px_#FF6B35] text-accent"
                    : "shadow-[3px_3px_0px_black]"
                }`}
              >
                {count}
              </div>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <NotificationModal
          title="No Questions Found"
          message={error}
          handleModalVisibility={() => setError(null)}
        />
      )}

      <div className="flex mt-3">
        <button
          disabled={!canStart}
          onClick={startGame}
          className={`py-1 px-3 basis-1/2 surface-pixel-border bg-accent ${
            !canStart ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
          }`}
        >
          {loading ? "Loading..." : "Start Game!"}
        </button>

        <button
          onClick={copyRoomLink}
          className="flex items-center justify-center gap-1 bg-surface text-surface-2 py-1 px-3 basis-1/2 surface-pixel-border cursor-pointer"
        >
          <img src={Link} className="h-6 rotate-30 p-1 link-filter" />
          Invite Players
        </button>
      </div>
    </div>
  );
}
