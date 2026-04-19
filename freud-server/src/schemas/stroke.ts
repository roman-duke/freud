import z from "zod";

export const singleStrokeGroupSchema = z.object({
  // This is the stroke id, to aid with the undo/redo functionality
  id: z.number(),

  // A line segment takes the following form:
  // ["drawing mode", "color index", "line width", "startPointX", "startPointY", "endPointX", "endPointY"]
  line: z.tuple([
    z.number(),
    z.number(),
    z.number(),
    z.number(),
    z.number(),
    z.number(),
    z.number(),
  ]),
});

export type SingleStroke = z.infer<typeof singleStrokeGroupSchema>;

// TODO: Update this bit to use proper mapped types
export type StrokeGroup = {
  id: SingleStroke["id"];
  lines: SingleStroke["line"][];
};
