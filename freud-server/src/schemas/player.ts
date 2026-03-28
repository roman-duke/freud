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
  avatarId: z.number(),
});
export type Player = z.infer<typeof playerSchema>;

export const createPlayerSchema = playerSchema
  .omit({ score: true })
  .extend({
    role: z.literal("player"),
  });
export const createHostSchema = playerSchema
  .omit({
    roomId: true,
    score: true,
  })
  .extend({
    role: z.literal("host"),
  });

export type CreateHost = z.infer<typeof createHostSchema>;
export type CreatePlayer = z.infer<typeof createPlayerSchema>;
