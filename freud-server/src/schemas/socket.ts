import z from "zod";
import { createHostSchema, createPlayerSchema } from "./player";
import { WebSocket } from "ws";
import { questionSchema } from "./question";

const gameMessageSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("createRoom"),
    payload: createHostSchema,
  }),
  z.object({
    type: z.literal("joinRoom"),
    payload: createPlayerSchema,
  }),
  z.object({
    type: z.literal("leaveRoom"),
    payload: z.object({
      playerId: z.uuidv4(),
    }),
  }),
  z.object({
    type: z.literal("updateMaxPlayers"),
    payload: z.object({
      roomId: z.string(),
      maxPlayers: z.number().min(2).max(12),
    }),
  }),
  z.object({
    type: z.literal("createQuestions"),
    payload: z.object({
      roomId: z.string(),
      questions: questionSchema.array().min(5),
    }),
  }),
  z.object({
    type: z.literal("startRound"),
    payload: z.object({
      roomId: z.string(),
    }),
  }),
  z.object({
    type: z.literal("submitAnswer"),
    payload: z.object({
      round: z.number(),
      roomId: z.string(),
      playerId: z.string(),
      answer: z.union([z.number(), z.string(), z.boolean()]),
    }),
  }),
]);

export type GameMessage = z.infer<typeof gameMessageSchema>;

const baseFields = {
  roomId: z.string(),
  message: z.string(),
};

const systemMessageSchema = z.enum([
  "roomOwner",
  "leftRoom",
  "joinRoom",
  "likedQuestion",
  "dislikedQuestion",
  "correctGuess",
  "revealAnswer",
  "activeQuestion",
]);

export const chatMessageSchema = z.discriminatedUnion("type", [
  z.object({
    ...baseFields,
    type: z.literal("userMessage"),
    username: z.string(),
  }),
  ...systemMessageSchema.options.map((type) =>
    z.object({
      ...baseFields,
      type: z.literal(type),
    }),
  ),
]);

export type ChatMessage = z.infer<typeof chatMessageSchema>;

// The data received by the web socket
export const socketMessageSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("game"),
    body: gameMessageSchema,
  }),
  z.object({
    type: z.literal("chat"),
    body: chatMessageSchema,
  }),
]);

export type SocketMessage = z.infer<typeof socketMessageSchema>;

export type GameSocket = WebSocket & {
  playerId?: string;
};
