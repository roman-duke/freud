import { usePlayers } from "@/app/context/player-context";
import { useRoom } from "@/app/context/room-context";
import { useWS } from "@/app/context/socket-context";
import { play } from "@/features/home/hooks/sound-effects";
import type { DistributiveOmit, QuestionAnswer } from "@/types/game-actions";
import {
  type Dispatch,
  type SetStateAction,
  useState,
  useEffect,
  useMemo,
} from "react";
import { RoundTransition } from "../../components/round-transition";
import type { Question } from "../../lib/schema";
import { AnswerReveal } from "./answer-reveal";
import { FillInBlankQuestion } from "./questions/fill-in-blank";
import { MultipleChoiceQuestion } from "./questions/multiple-choice";
import { TrueFalseQuestion } from "./questions/true-false";

export function TriviaGameplay({
  playState,
  setPlayState,
  introTime,
  // outroTime,
  currentRound,
  currentQuestion,
  questionSolution,
}: {
  playState: "round" | "question" | "answerReveal";
  setPlayState: Dispatch<SetStateAction<"round" | "question" | "answerReveal">>;
  introTime: number;
  outroTime: number;
  currentRound: number;
  questionSolution: QuestionAnswer | null;
  currentQuestion: DistributiveOmit<Question, "answer" | "hint"> | null;
}) {
  const { subscribe } = useWS();
  const { myself, roomPlayers } = usePlayers();
  const { gameCategory } = useRoom();
  const isHostSpectating =
    myself?.role === "host" && gameCategory !== "general";

  const [correctStatus, setCorrectStatus] = useState<boolean | null>(null);
  const [frameSrc, setFrameSrc] = useState<string | null>(null);
  const statusClass =
    correctStatus === true ? "correct" : correctStatus === false ? "wrong" : "";

  // image / rebus / reveal questions carry a picture and need a taller frame;
  // the round transition between questions masks the height change.
  // reveal questions actually don't carry an image during the reveal process
  // but we shall reserve a space for an image to be rendered because images would
  // be streamed to the client by the server
  const hasImage = currentQuestion && currentQuestion.format !== "text";

  // reveal questions have their imageUrl withheld and instead receive the
  // progressively-clearer frames streamed over the socket; image / rebus
  // questions carry a static imageUrl.
  const isReveal = currentQuestion?.format === "reveal";
  const mediaSrc = isReveal ? frameSrc : (currentQuestion?.imageUrl ?? null);

  // Whenever round changes, then the playState should start at "round"
  useEffect(() => {
    // Reset the correctStatus at the start of each round
    setCorrectStatus(null);
    // Drop the previous round's reveal frames
    setFrameSrc(null);

    if (playState !== "round") setPlayState("round");
  }, [currentRound]);

  useEffect(() => {
    return subscribe((data) => {
      if (data.type === "answerGrade") {
        const correctStatus = data.payload.isCorrect;
        setCorrectStatus(correctStatus);

        // For wrong answers, only the players get the "annoying" sound effect
        if (correctStatus === false) {
          play("wrong");
        } else {
          play("correct");
        }
      }

      // Progressive reveal: the server streams one base64 frame per message,
      // each clearer than the last. Tolerate a bare base64 string or a
      // ready-made data URL.
      if (data.type === "imageReveal") {
        const frame = data.payload.data;
        if (typeof frame === "string") {
          setFrameSrc(
            frame.startsWith("data:")
              ? frame
              : `data:image/png;base64,${frame}`,
          );
        }
      }
    });
  }, [subscribe]);

  const getHostWaitingScreenText = useMemo(() => {
    if (roomPlayers.length <= 2) {
      // Get the player
      const player = roomPlayers.filter((p) => p.id !== myself?.id)[0];
      return `${player?.username} is answering...`;
    }

    return "Players are answering...";
  }, [roomPlayers]);

  return (
    <div
      className={`relative ${
        hasImage ? "h-104 max-h-136" : "h-72 max-h-90"
      } overflow-scroll ${statusClass}`}
    >
      {playState === "round" && (
        <RoundTransition introTime={introTime} currRound={currentRound} />
      )}

      {playState === "question" && currentQuestion && !isHostSpectating && (
        <div className="flex flex-col min-h-0 items-center space-y-1 p-5">
          {hasImage && <QuestionImage src={mediaSrc} />}
          {currentQuestion.type === "multipleChoice" && (
            <MultipleChoiceQuestion
              mcq={currentQuestion}
              currRound={currentRound}
            />
          )}
          {currentQuestion.type === "fillInBlank" && (
            <FillInBlankQuestion
              fibQ={currentQuestion}
              currRound={currentRound}
            />
          )}

          {currentQuestion.type === "T/F" && (
            <TrueFalseQuestion tfQ={currentQuestion} currRound={currentRound} />
          )}
        </div>
      )}

      {playState === "question" && isHostSpectating && (
        <div className="flex items-center justify-center text-center text-3xl text-accent p-4 h-full">
          {getHostWaitingScreenText}
        </div>
      )}

      {playState === "answerReveal" && currentQuestion && questionSolution && (
        <div className="flex flex-col items-center space-y-2 p-5">
          {/* show the last (clearest) streamed frame / static image with the answer */}
          {hasImage && (
            <QuestionImage
              src={questionSolution.imageUrl ?? null}
            />
          )}
          <AnswerReveal question={currentQuestion} answer={questionSolution} />
        </div>
      )}
    </div>
  );
}

// Reserved-size media box for image / rebus / reveal questions. It holds its
// space so the picture never shifts the question or options beneath it. `src`
// is a static image (image/rebus) or the latest streamed frame (reveal); it may
// be null for a reveal that hasn't received its first frame yet.
function QuestionImage({ src }: { src: string | null }) {
  return (
    <div className="mb-3 flex h-44 w-full max-w-md shrink-0 items-center justify-center overflow-hidden rounded-lg bg-black/5 sm:h-52">
      {src && (
        <img
          src={src}
          alt=""
          draggable={false}
          className="h-full w-full object-contain"
        />
      )}
    </div>
  );
}
