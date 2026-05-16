import { useChat } from "@/app/context/chat-context";
import { useMusicTheme } from "@/app/context/home-theme";
import { usePlayers } from "@/app/context/player-context";
import { useRoom } from "@/app/context/room-context";
import { useWS } from "@/app/context/socket-context";
import type { Question } from "@/features/game-room/lib/schema";
import { multiPlayerReminderBank } from "@/lib";
import { useState, useEffect } from "react";
import { QuestionsPanel } from "./curator";

export function PersonalTriviaSetup({ mobileMode }: { mobileMode: boolean }) {
  const { send, subscribe } = useWS();
  const { roomCode } = useRoom();
  const { setMessages } = useChat();
  const { pauseAudio } = useMusicTheme();
  const { myself, roomPlayers } = usePlayers();

  // State variable to hold the created questions
  const [createdQuestions, setCreatedQuestions] = useState<Question[]>([]);
  const [showMinQuestionsWarning, setShowMinQuestionsWarning] = useState(false);
  const [loading, setLoading] = useState(false);

  const startGame = () => {
    if (loading) return;

    if (createdQuestions.length >= 2 && roomPlayers.length >= 2) {
      setLoading(true);
      send({
        type: "game",
        body: {
          type: "createQuestions",
          payload: { roomId: roomCode, questions: createdQuestions },
        },
      });

      return;
    }

    if (createdQuestions.length < 5) {
      setShowMinQuestionsWarning(true);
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
        pauseAudio();
      }
    });
  }, [subscribe]);

  return (
    myself?.role === "host" && (
      <QuestionsPanel
        beginGame={startGame}
        loading={loading}
        mobileMode={mobileMode}
        questionsCreated={createdQuestions}
        setQuestionsCreated={setCreatedQuestions}
        isQuestionsWarning={showMinQuestionsWarning}
        setIsQuestionsWarning={setShowMinQuestionsWarning}
      />
    )
  );
}
