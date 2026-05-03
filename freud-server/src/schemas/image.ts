import z from "zod";

export const processImageSchema = z.object({
  body: z.discriminatedUnion("mode", [
    z.object({
      mode: z.literal("linarov"),
      algorithm: z.enum(["canny", "sobel"]),
      roomId: z.string(),
    }),
    z.object({
      mode: z.literal("pixel"),
      roomId: z.string(),
    }),
  ]),
});

export type ImageProcessReq = z.infer<typeof processImageSchema>;

const CannyResponse = z.object({
  status: z.string(),
  mode: z.literal("canny"),
  num_contours: z.number(),
  contours: z.array(z.array(z.tuple([z.number(), z.number()]))),
  width: z.number(),
  height: z.number(),
});

const SobelResponse = z.object({
  status: z.string(),
  num_stages: z.number(),
  mode: z.literal("sobel"),
  stages: z.array(z.string()),
});

export const imageProcessResSchema = z.union([CannyResponse, SobelResponse]);
export type ImageProcessRes = z.infer<typeof imageProcessResSchema>;
