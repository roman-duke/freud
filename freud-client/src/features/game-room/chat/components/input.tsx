import { usePlayers } from "@/app/context/player-context";
import { useRoom } from "@/app/context/room-context";
import { useWS } from "@/app/context/socket-context";
import { useUsername } from "@/app/context/username-context";
import { useState, type ChangeEvent } from "react";

export function ChatInput() {
  const { send } = useWS();
  // const { setMessages } = useChat();
  const { roomCode } = useRoom();
  const { username } = useUsername();
  const { playerId } = usePlayers();
  const [inputVal, setInputVal] = useState("");
  const inputValLength = inputVal.length;

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    // Set max input character count to 100
    if (value.length <= 100) {
      setInputVal(value);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && inputVal !== "") {
      // Construct and update the messages state variable accordingly
      const message = {
        type: "userMessage",
        msg: inputVal,
      } as const;

      // Clear the inputVal
      setInputVal("");

      // Then broadcast to all users
      send({
        type: "chat",
        body: {
          type: "userMessage",
          username,
          playerId,
          roomId: roomCode,
          message: message.msg,
        },
      });
    }
  };

  return (
    <>
      <input
        enterKeyHint="send"
        value={inputVal}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        className="w-full text-center p-1.5 outline-0 placeholder:text-surface/50 text-text-secondary"
        placeholder="Type your message here..."
      />

      <span
        className={`absolute right-2 top-1/2 -translate-y-1/2 ${inputValLength ? "visible" : "invisible"}`}
      >
        {inputValLength}
      </span>
    </>
  );
}
