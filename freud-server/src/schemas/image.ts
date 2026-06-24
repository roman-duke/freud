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

export const edgeDetectionResponse = z.object({
  status: z.string(),
  mode: z.union([z.literal("canny"), z.literal("sobel")]),
  num_contours: z.number(),
  contours: z.array(z.array(z.tuple([z.number(), z.number()]))),
  width: z.number(),
  height: z.number(),
});

export const pixelationResponse = z.object({
  status: z.string(),
  mode: z.literal("pixel"),
  upscaled: z.boolean(),
  pixelate_stages: z.number(),
  pixel_images: z.array(z.string()),
  width: z.number(),
  height: z.number(),
});

const imageResponseSchema = edgeDetectionResponse.or(pixelationResponse);

export type ImageProcessRes = z.infer<typeof imageResponseSchema>;
