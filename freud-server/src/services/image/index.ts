import { ImageProcessReq } from "../../schemas/image";

const PYTHON_SERVICE_URL =
  process.env.PYTHON_SERVICE_URL || "http://localhost:5000";

export async function processImage(
  imageBuffer: Buffer,
  payload: ImageProcessReq["body"],
): Promise<unknown> {
  // TODO: any preprocessing before forwarding to python service

  let endPoint: string;
  let body: BodyInit;
  const image_data = Buffer.from(imageBuffer).toString("base64");

  if (payload.mode === "linarov") {
    endPoint = "/detect-edges";
    body = JSON.stringify({
      image_data,
      mode: payload.algorithm,
    });
  } else {
    endPoint = "/pixelate";
    body = JSON.stringify({
      image_data,
    });
  }

  const response = await fetch(`${PYTHON_SERVICE_URL}${endPoint}`, {
    method: "POST",
    body,
  });

  if (!response.ok) {
    throw new Error(`Python service error: ${response.status}`);
  }

  return response.json();
}
