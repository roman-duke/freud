import { usePlayers } from "@/app/context/player-context";
import { useRoom } from "@/app/context/room-context";
import { useWS } from "@/app/context/socket-context";
import { play } from "@/features/home/hooks/sound-effects";
import type { DistributiveOmit } from "@/types/game-actions";
import { type Dispatch, type SetStateAction, useState, useEffect, useMemo } from "react";
import { RoundTransition } from "../../components/round-transition";
import type { QuestionAnswer, Question } from "../../lib/schema";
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
  currentQuestion: DistributiveOmit<Question, "answer" | "hint">;
}) {
  const { subscribe } = useWS();
  const { myself, roomPlayers } = usePlayers();
  const { gameCategory } = useRoom();
  const isHostSpectating = myself?.role === "host" && gameCategory !== "general";

  const [correctStatus, setCorrectStatus] = useState<boolean | null>(null);
  const statusClass =
    correctStatus === true ? "correct" : correctStatus === false ? "wrong" : "";

  // Whenever round changes, then the playState should start at "round"
  useEffect(() => {
    // Reset the correctStatus at the start of each round
    setCorrectStatus(null);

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
    <div className={`relative h-72 max-h-90 overflow-scroll ${statusClass}`}>
      {playState === "round" && (
        <RoundTransition introTime={introTime} currRound={currentRound} />
      )}

      {playState === "question" && !isHostSpectating && (
        <div className="flex flex-col min-h-0 items-center space-y-1 p-5">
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

      {playState === "answerReveal" && questionSolution && (
        <AnswerReveal question={currentQuestion} answer={questionSolution} />
      )}
    </div>
  );
}
