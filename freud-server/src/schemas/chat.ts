import z from "zod";

export const chatSchema = z.object({
  roomId: z.string(),
  username: z.string(),
  // Possible notification states
  // --> "Player x guessed the answer in x seconds"
  // --> "Player x joined the room"
  // --> "Player x left the room"
  // --> "Active quesiton no: 5"
  // --> "Player x liked the question"
  // --> "Player x disliked the question"
  // --> "The answer was "My name is Eren Jaeger""
  type: z.enum([
    "roomOwner",
    "leftRoom",
    "joinRoom",
    "likedQuestion",
    "dislikedQuestion",
    "correctGuess",
    "revealAnswer",
    "activeQuestion",
    "userMessage",
  ]),
  message: z.string(),
});

export type ChatMessage = z.infer<typeof chatSchema>;
