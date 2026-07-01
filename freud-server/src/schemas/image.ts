import z from "zod";

export const processImageSchema = z.object({
  body: z.discriminatedUnion("mode", [
    z.object({
      mode: z.literal("linarov"),
      algorithm: z.enum(["canny", "sobel"]),
      roomId: z.string(),
    }),
    z.object({
      mode: z.enum(["pixel", "blur"]),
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

const baseRevealResponse = z.object({
  status: z.string(),
  upscaled: z.boolean(),
  width: z.number(),
  height: z.number(),
})

export const revealResponseSchema = z.discriminatedUnion("mode", [
  baseRevealResponse.extend({
    mode: z.literal("pixel"),
    pixelate_stages: z.number(),
    pixel_images: z.array(z.string()),
  }),
  baseRevealResponse.extend({
    mode: z.literal("blur"),
    blur_stages: z.number(),
    blur_images: z.array(z.string()),
  }),
]);

const imageResponseSchema = edgeDetectionResponse.or(revealResponseSchema);

export type ImageProcessRes = z.infer<typeof imageResponseSchema>;
