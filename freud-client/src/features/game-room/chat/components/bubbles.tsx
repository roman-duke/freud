import { useWS } from "@/app/context/socket-context";
import type { UserChatMessage } from "@/types/chat";
import { useState, useEffect } from "react";

export function ChatBubbles() {
  const { subscribe } = useWS();
  const [messageStack, setMessageStack] = useState<
    (UserChatMessage & { id: number })[]
  >([]);

  useEffect(() => {
    return subscribe((data) => {
      if (data.type === "chatMessage") {
        if (data.payload.type === "userMessage") {
          const newChat = data.payload;

          // Construct a new message from this (based on the current timestamp)
          const currentTimeStamp = Date.now();
          const uniqueChat = {
            id: currentTimeStamp,
            ...newChat,
          };

          // Append this latest message to the message stack and then set to
          // automatically disappear after 3 seconds.
          setMessageStack((prev) => [...prev, uniqueChat]);

          const messageAutoDelete = () => {
            setMessageStack((prev) =>
              prev.filter((msg) => msg.id !== currentTimeStamp),
            );
          };

          setTimeout(messageAutoDelete, 1500);
        }
      }
    });
  }, [subscribe]);

  return (
    <div className="chat-bubbles flex-col-reverse h-full justify-start items-end gap-y-1 absolute inset-0 pointer-events-none">
      {messageStack.map((msg) => (
        <div
          key={`${msg.id}-${msg.author}-${msg.msg.length}`}
          className="flex gap-x-1 bg-surface-2 px-1.5 py-1 border"
        >
          <span className="font-bold">{msg.author}:</span>
          <span className="truncate">
            {" "}
            {msg.msg.length > 20 ? `${msg.msg.slice(0, 20)}...` : msg.msg}{" "}
          </span>
        </div>
      ))}
    </div>
  );
}
