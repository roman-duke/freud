import z from "zod";

const gameMessageSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("createRoom"),
    payload: z.object({
      role: z.literal("host"),
      username: z.string().min(1, { error: "A valid username is required." }),
    })
  }),
  z.object({
    type: z.literal("joinRoom"),
    payload: z.object({
      role: z.literal("player"),
      username: z.string().min(1, { error: "A valid username is required." }),
    })
  }),
  z.object({
    type: z.literal("createQuiz"),
    payload: z.any(),
  }),
  z.object({
    type: z.literal("submitAnswer"),
    payload: z.any(),
  }),
]);

export type GameMessage = z.infer<typeof gameMessageSchema>;

// export const chatMessageSchema = z.object({

// });


// The data received by the web socket
export const socketMessageSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("game"),
    body: gameMessageSchema
  }),
]);

export type SocketMessage = z.infer<typeof socketMessageSchema>;
