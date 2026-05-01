import z from "zod";

export const processImageSchema = z.object({
  body: z.discriminatedUnion("mode", [
    z.object({
      mode: z.literal("linarov"),
      algorithm: z.enum(["canny", "sobel"]),
    }),
    z.object({
      mode: z.literal("pixel"),
    }),
  ]),
});

export type ImageProcessReq = z.infer<typeof processImageSchema>;
