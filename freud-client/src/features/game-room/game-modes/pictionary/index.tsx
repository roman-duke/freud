import { usePlayers } from "@/app/context/player-context";
import { useRoom } from "@/app/context/room-context";
import { useWS } from "@/app/context/socket-context";
import { play } from "@/features/home/hooks/sound-effects";
import { useState, useEffect } from "react";
import { PictionaryGameplay } from "./gameplay";
import { PictionarySetup } from "./setup/personal";
import { useMusicTheme } from "@/app/context/home-theme";

export function PictionaryMode() {
  const { subscribe } = useWS();
  const { setRoomPlayers } = usePlayers();
  const { roomState, setRoomState, round, setRound, setCurrentDrawerId } =
    useRoom();
  const { pauseAudio } = useMusicTheme();

  const [roundWordLengths, setRoundWordLengths] = useState<number[]>([]);
  const [roundWord, setRoundWord] = useState<string | null>(null);
  const [roundImage, setRoundImage] = useState<string | null>(null);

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

        // stop the music theme from playing once the game starts
        pauseAudio();

        setGameplayState("round");
        // Drop the previous turn's reveal image so it can't flash on the next
        setRoundImage(null);

        // play the round transition audio
        play("roundTransition");
      } else if (data.type === "roundWord") {
        setRoundWord(data.payload.word);
        setGameplayState("guessWord");
      } else if (data.type === "roundWordLength") {
        setRoundWordLengths(data.payload.wordLengths);
      } else if (data.type === "playerDrawing") {
        // Track the current drawer so the canvas/tools gate on them
        setCurrentDrawerId(data.payload.playerId);
        // Everyone enters the play view now; the turn-intro beat (rendered in
        // gameplay) overlays the canvas while the server holds the intro delay.
        // Guessers otherwise never leave "round" since they skip `roundWord`.
        setGameplayState("guessWord");
      } else if (data.type === "roundOutro") {
        // Update the player list (to reflect the latest scores)
        // And also reveal the answer at that point
        setRoomPlayers([...data.payload.players]);

        if (data.payload.mode !== "pictionary") return;
        setRoundWord(data.payload.word);
        setRoundImage(data.payload.roundImage ?? null);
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
          wordSegments={roundWordLengths}
          correctWord={roundWord}
          roundImage={roundImage}
        />
      )}
    </>
  );
}
