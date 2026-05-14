import { createContext, useContext, useState, type ReactNode } from "react";
import type { ChatMessage } from "@/types/chat";
import { useRoom } from "./room-context";

const ChatContext = createContext<{
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  copyRoomLink: () => void;
  clearMessages: () => void;
} | null>(null);

function ChatProvider({ children }: { children: ReactNode }) {
  const { roomCode } = useRoom();
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const copyInviteLink = () => {
    if (!roomCode) return;

    const roomLink = window.origin + "?" + roomCode;
    navigator.clipboard.writeText(roomLink);
    const message = {
      type: "copiedLink",
      msg: "Room link copied to clipboard!",
    } as const;
    setMessages((prev) => [...prev, message]);
  };

  const clearMessages = () => {
    setMessages([]);
  }

  return (
    <ChatContext.Provider
      value={{ messages, setMessages, copyRoomLink: copyInviteLink, clearMessages }}
    >
      {children}
    </ChatContext.Provider>
  );
}

function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used within a ChatProvider");

  return ctx;
}

export { ChatProvider, useChat };
