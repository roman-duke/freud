import { usePlayers } from "@/app/context/player-context";
import { useRoom } from "@/app/context/room-context";
import { useWS } from "@/app/context/socket-context";
import { play } from "@/features/home/hooks/sound-effects";
import type { DistributiveOmit } from "@/types/game-actions";
import { useState, useEffect } from "react";
import type { Question, QuestionAnswer } from "../../lib/schema";
import { TriviaGameplay } from "./gameplay";
import { PersonalTriviaSetup } from "./setup/personal-trivia";
import { GeneralTriviaSetup } from "./setup/general-trivia";
import { useMusicTheme } from "@/app/context/home-theme";

export function TriviaMode() {
  const { subscribe } = useWS();
  const { setRoomPlayers } = usePlayers();
  const { roomState, setRoomState, round, setRound, gameCategory, isMobile } =
    useRoom();
  const { pauseAudio } = useMusicTheme();

  const [roundQuestion, setRoundQuestion] =
    useState<DistributiveOmit<Question, "answer" | "hint"> | null>(null);
  const [qSolution, setQSolution] = useState<QuestionAnswer | null>(null);
  const [roundIntroTime, setRoundIntroTime] = useState<number>(0);
  const [roundOutroTime, setRoundOutroTime] = useState<number>(0);

  // There are three possible states for the gameplay area. The first
  // state is the screen that shows the animation for the current round
  // that the players are on, the second is the actual display of the
  // questions and the third is the answerReveal.

  // This playState is ideally meant to be discriminated union that basically
  // has the currentQuestion property when the "state" field is not round.
  // With the modeling done that way, typescript can easily handle the narrowing
  // as opposed to the monstrosity that we have in the jsx below.
  const [gameplayState, setGameplayState] = useState<
    "round" | "question" | "answerReveal"
  >("round");

  useEffect(() => {
    return subscribe((data) => {
      if (data.type === "roundIntro") {
        setRoomState("active");
        setRound(data.payload.round + 1);
        setRoundIntroTime(data.payload.roundStartDelay);
        setRoundOutroTime(data.payload.roundEndDelay);

        // Stop the theme song from playing
        pauseAudio();

        setGameplayState("round");
        // Play the round transition audio
        play("roundTransition");
      } else if (data.type === "roundQuestion") {
        // Update the round question
        setRoundQuestion(data.payload.question);
        setGameplayState("question");
      } else if (data.type === "roundOutro") {
        // Update the player list (to reflect the latest scores)
        // And also reveal the answer at that point
        setRoomPlayers([...data.payload.players]);

        if (data.payload.mode !== "trivia") return;
        const questionWithAnswer = data.payload.question;

        // Hmmm, this seems really really messy
        setQSolution(() => {
          if (questionWithAnswer.type === "multipleChoice") {
            return {
              type: "multipleChoice",
              answer: questionWithAnswer.answer,
            };
          } else if (questionWithAnswer.type === "T/F") {
            return {
              type: "T/F",
              answer: questionWithAnswer.answer,
            };
          } else {
            return {
              type: "fillInBlank",
              answer: questionWithAnswer.answer,
            };
          }
        });
        setGameplayState("answerReveal");
      } else if (data.type === "gameOver") {
        setRoomState("finished");
        setRoomPlayers([...data.payload.players]);
      }
    });
  }, [subscribe]);

  return (
    <div className="h-full">
      {roomState === "config" && gameCategory === "personal" && (
        <PersonalTriviaSetup mobileMode={isMobile} />
      )}
      {roomState === "config" && gameCategory === "general" && (
        <GeneralTriviaSetup />
      )}
      {roomState === "active" && (
        <TriviaGameplay
          currentRound={round}
          playState={gameplayState}
          setPlayState={setGameplayState}
          introTime={roundIntroTime}
          outroTime={roundOutroTime}
          currentQuestion={roundQuestion}
          // Question solution only exists at the end of each round
          questionSolution={qSolution}
        />
      )}
    </div>
  );
}
