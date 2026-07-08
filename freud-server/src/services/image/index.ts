import z from "zod";
import {
  edgeDetectionResponse,
  ImageProcessReq,
  ImageProcessRes,
  revealResponseSchema,
} from "../../schemas/image";
import sharp from "sharp";

const CONTOUR_SERVICE_URL =
  process.env.CONTOUR_SERVICE_URL || "http://localhost:5000";

export async function processImage(
  imageBuffer: Buffer,
  payload: ImageProcessReq["body"],
): Promise<ImageProcessRes> {
  // Use sharp for quick pre-processing before encoding and sending to the
  // contour service
  const compressedImage = await imagePreProcess(imageBuffer);

  let endPoint: string;
  let body: BodyInit;
  const image_data = Buffer.from(compressedImage).toString("base64");

  if (payload.mode === "linarov") {
    endPoint = "/detect_edges";
    body = JSON.stringify({
      image_data,
      mode: payload.algorithm,
    });
  } else {
    endPoint = "/reveal";
    body = JSON.stringify({
      image_data,
      mode: payload.mode,
    });
  }

  const response = await fetch(`${CONTOUR_SERVICE_URL}${endPoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });

  if (!response.ok) {
    throw new Error(`Python service error: ${response.status}`);
  }

  const res = await response.json();
  const parsedBody =
    payload.mode === "linarov"
      ? edgeDetectionResponse.safeParse(res)
      : revealResponseSchema.safeParse(res);

  if (parsedBody.error) {
    const zodErrors = parsedBody.error;
    console.error(zodErrors);
    throw new Error(`Validation Error:`, zodErrors);
  }

  return parsedBody.data;
}

/**
 * The only pre-processing that is currently happening is just the
 * compression of the images
 */
async function imagePreProcess(imgBuffer: Buffer) {
  const compressed = await sharp(imgBuffer)
    // Auto-orient from the EXIF Orientation tag (and strip it), so HEIF photos
    // that rely on the tag — iPhone shots especially — aren't fed to the
    // contour service sideways.
    .rotate()
    // Using "1024" because apparently it is a good enough default;
    // it shall be tweaked accordingly.
    .resize({
      width: 1024,
      withoutEnlargement: true,
    })
    .toBuffer();

  return compressed;
}
