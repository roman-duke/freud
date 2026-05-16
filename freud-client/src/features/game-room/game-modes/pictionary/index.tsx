import { usePlayers } from "@/app/context/player-context";
import { useRoom } from "@/app/context/room-context";
import { useWS } from "@/app/context/socket-context";
import { play } from "@/features/home/hooks/sound-effects";
import { useState, useEffect } from "react";
import { PictionaryGameplay } from "./gameplay";
import { PictionarySetup } from "./setup/personal";

export function PictionaryMode() {
  const { subscribe } = useWS();
  const { setRoomPlayers } = usePlayers();
  const { roomState, setRoomState, round, setRound } = useRoom();

  const [roundWordLength, setRoundWordLength] = useState<number>(0);
  const [roundWord, setRoundWord] = useState<string | null>(null);

  const [roundIntroTime, setRoundIntroTime] = useState<number>(0);
  const [roundOutroTime, setRoundOutroTime] = useState<number>(0);

  // There are three possible states for the gameplay area. The first
  // state is the screen that shows the animation for the current round
  // that the players are on, the second is the actual display of the
  // questions and the third is the answerReveal.
  const [gameplayState, setGameplayState] = useState<
    "round" | "guessWord" | "answerReveal"
  >("round");

  useEffect(() => {
    return subscribe((data) => {
      if (data.type === "roundIntro") {
        setRoomState("active");
        setRound(data.payload.round + 1);
        setRoundIntroTime(data.payload.roundStartDelay);
        setRoundOutroTime(data.payload.roundEndDelay);

        setGameplayState("round");

        // play the round transition audio
        play("roundTransition");
      } else if (data.type === "roundWord") {
        setRoundWordLength(data.payload.wordLength);
        setGameplayState("guessWord");
      } else if (data.type === "roundOutro") {
        // Update the player list (to reflect the latest scores)
        // And also reveal the answer at that point
        setRoomPlayers([...data.payload.players]);

        if (data.payload.mode !== "pictionary") return;
        setRoundWord(data.payload.word);
        setGameplayState("answerReveal");
      } else if (data.type === "gameOver") {
        setRoomState("finished");
        setRoomPlayers([...data.payload.players]);
      }
    });
  }, [subscribe]);

  return (
    <>
      {roomState === "config" && <PictionarySetup />}
      {roomState === "active" && (
        <PictionaryGameplay
          currentRound={round}
          playState={gameplayState}
          setPlayState={setGameplayState}
          introTime={roundIntroTime}
          outroTime={roundOutroTime}
          currentWordLength={roundWordLength}
          correctWord={roundWord}
        />
      )}
    </>
  );
}
