import { useChat } from "@/app/context/chat-context";
import { usePlayers } from "@/app/context/player-context";
import { useWS } from "@/app/context/socket-context";
import { play } from "@/features/home/hooks/sound-effects";
import { useRef, useEffect, useCallback } from "react";
import { usernameShortener } from "@/utils";
import type { ChatMessage } from "@/types/chat";
import type { AppMessageRes } from "@/types/game-actions";

export function ChatArea() {
  const { subscribe } = useWS();
  const { messages, setMessages } = useChat();
  const { roomPlayers, setRoomPlayers } = usePlayers();

  // Mirror roomPlayers in a ref so the socket message subscriber can read
  // the latest value without adding it to the effect's dependency array
  const roomPlayersRef = useRef(roomPlayers);
  const chatAreaRef = useRef<HTMLDivElement | null>(null);

  // Side effect for syncing the playersRef to the roomPlayers
  useEffect(() => {
    roomPlayersRef.current = roomPlayers;
  }, [roomPlayers]);

  useEffect(() => {
    return subscribe((data: AppMessageRes) => {
      if (data.type === "chatMessage" && data.payload.type !== "ack") {
        setMessages((prev) => [...prev, data.payload]);

        // Play chat notification for only userMessages
        if (data.payload.type === "userMessage") {
          play("chatNotification");
        }
      } else if (data.type === "playerLeave") {
        // Get the username of the player who left
        const departedPlayer = roomPlayersRef.current.find(
          (player) => player.id === data.payload.id,
        );
        const departedMsg = {
          type: "leftRoom",
          msg: `${usernameShortener(departedPlayer?.username ?? "")} left the room!`,
        } as const;

        setMessages((prev) => [...prev, departedMsg]);

        // Now, update the room players state
        setRoomPlayers((players) =>
          players.filter((player) => player.id !== data.payload.id),
        );

        // Play the player exit sound effect
        play("roomLeave");
      } else if (data.type === "roundIntro") {
        setMessages((prev) => [
          ...prev,
          { type: "roundProgress", msg: `Round ${data.payload.round + 1} in progress` },
        ]);
      } else if (data.type === "gameOver") {
        setMessages((prev) => [
          ...prev,
          { type: "gameOver", msg: "Game over!" },
        ]);
      } else if (data.type === "playerJoin") {
        // Update the room players state
        setRoomPlayers((prev) => [...prev, data.payload]);

        // Get the username of the player who just joined
        const joinMsg = {
          type: "joinRoom",
          msg: `${usernameShortener(data.payload.username)} joined the room!`,
        } as const;
        setMessages((prev) => [...prev, joinMsg]);

        // Play the join sound effect
        play("roomJoin");
      }
    });
  }, [subscribe]);

  useEffect(() => {
    if (!chatAreaRef.current) return;

    const parentElem = chatAreaRef.current.parentElement;
    if (!parentElem) return;

    const scrollableHeight =
      chatAreaRef.current.scrollHeight - parentElem.clientHeight;

    if (scrollableHeight >= 0) {
      parentElem.scrollTo({
        top: scrollableHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  const textColorPicker = useCallback((type: ChatMessage["type"]) => {
    switch (type) {
      case "joinRoom":
        return "text-join";
      case "leftRoom":
      case "multiplayerReminder":
      case "imageProcessingError":
        return "text-leave";
      case "roomOwner":
        return "text-owner";
      case "userMessage":
        return "text-text-secondary-2";
      case "activeQuestion":
      case "roundProgress":
        return "text-[#B39DDB]";
      case "gameOver":
        return "text-[#FFD54F]";
      case "copiedLink":
        return "text-[#64B5F6]";
      case "correctGuess":
        return "text-success";
    }
  }, []);

  return (
    <div
      ref={chatAreaRef}
    >
      {messages.map((message, idx) => (
        <p
          key={idx}
          className={`${(idx + 1) % 2 === 0 ? "" : "bg-surface/20"} px-1 ${textColorPicker(message.type)}`}
        >
          {message.type === "userMessage" && (
            <span className="text-black">
              {usernameShortener(message.author)}:
            </span>
          )}{" "}
          {message.msg}
        </p>
      ))}
    </div>
  );
}
