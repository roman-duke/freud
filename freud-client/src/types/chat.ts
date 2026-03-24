type ChatMessage = {
  type:
    | "roomOwner"
    | "leftRoom"
    | "joinRoom"
    | "likedQuestion"
    | "dislikedQuestion"
    | "correctGuess"
    | "revealAnswer"
    | "activeQuestion"
    | "userMessage";
  author: string;
  msg: string;
};

export type { ChatMessage }
