import z from "zod";

// Given that the player and the host have the exact same properties
// and the only thing that differs is the permissions regarding creating
// questions and starting a game (data that is not part of the player schema)
// I don't see any concrete reason to use the discriminated union here. The
// typing info by the LSP would come in handy though.
const playerSchema = z.object({
  id: z.uuidv4(),
  score: z.number(),
  roomId: z.string(),
  username: z.string(),
  role: z.enum(["host", "player"]),
});
export type Player = z.infer<typeof playerSchema>;

export const createPlayerSchema = playerSchema.omit({ id: true, score: true });
export const createHostSchema = playerSchema.omit({
  id: true,
  roomId: true,
  score: true,
});

export type CreateHost = z.infer<typeof createHostSchema>;
export type CreatePlayer = z.infer<typeof createPlayerSchema>;
