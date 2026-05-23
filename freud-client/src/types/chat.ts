type ChatMessage = {
  msg: string;
} & (
  | {
      author: string;
      playerId: string;
      type: "userMessage";
    }
  | {
      type:
        | "roomOwner"
        | "leftRoom"
        | "joinRoom"
        | "copiedLink"
        | "likedQuestion"
        | "dislikedQuestion"
        | "correctGuess"
        | "revealAnswer"
        | "activeQuestion"
        | "multiplayerReminder"
        | "imageProcessingError"
        | "roundProgress"
        | "gameOver"

        // The acknowledged type to acknowledge deduplication of requests
        | "ack";
    }
);

type UserChatMessage = Extract<ChatMessage, { type: "userMessage" }>;

export type { ChatMessage, UserChatMessage };
