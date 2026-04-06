type ChatMessage = {
  msg: string;
} & (
  | {
      type: "userMessage";
      author: string;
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

        // The acknowledged type to acknowledge deduplication of requests
        | "ack";
    }
);

export type { ChatMessage };
