import z from "zod";

export const singleDrawGroupSchema = z.object({
  // This is the stroke id, to aid with the undo/redo functionality
  id: z.number(),

  // A line segment takes the following form:
  // ["drawing mode", "color index", ["line width"], "startPointX", "startPointY", ["endPointX"], ["endPointY"]]
  command: z.union([
    z.tuple([
      z.literal("brush"),
      z.number(),
      z.number(),
      z.number(),
      z.number(),
      z.number(),
      z.number(),
    ]),
    z.tuple([z.literal("fill"), z.number(), z.number(), z.number()]),
  ]),
});

export type SingleDrawGroup = z.infer<typeof singleDrawGroupSchema>;

export type DrawGroup = {
  id: SingleDrawGroup["id"];
  commands: SingleDrawGroup["command"][];
};
