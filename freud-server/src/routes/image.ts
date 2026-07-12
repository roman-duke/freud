import { Router, type RequestHandler } from "express";
import multer from "multer";
import { processImage } from "../services/image";
import { validate } from "../middleware";
import { processImageSchema } from "../schemas/image";
import { gameService } from "../services/game";
import { recordEvent } from "../services/analytics";

const inMemoryStorage = multer.memoryStorage();
const fileUpload = multer({
  storage: inMemoryStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // Put a cap of 5MB for now
  },
});

const imageRouter = Router();

// Wraps multer's single-file middleware so its errors — surface as clean JSON
// rather than falling through to the default HTML error page.
function uploadSingle(field: string): RequestHandler {
  const upload = fileUpload.single(field);

  return (req, res, next) => {
    upload(req, res, (err: unknown) => {
      if (err instanceof multer.MulterError) {
        const tooLarge = err.code === "LIMIT_FILE_SIZE";
        res
          .status(tooLarge ? 413 : 400)
          .json({
            message: tooLarge ? "Selected image too large" : err.message,
          });
        return;
      }

      if (err) {
        next(err);
        return;
      }

      next();
    });
  };
}

imageRouter.post(
  "/processImage",
  uploadSingle("linarov-file"),
  validate(processImageSchema),
  async (req, res) => {
    const { roomId } = req.body;
    const uploadedFile = req.file;

    if (!uploadedFile) {
      res.status(400).json({ message: "No image file provided!" });
      return;
    }

    // TODO: Contemplate if we send the client a response immediately the image
    // upload to the server is done or wait for the full round trip (also including
    // the call to the contour service for relevant opencv image processing for edge
    // detection, contour finding, pixelation, etc)
    const result = await processImage(uploadedFile.buffer, req.body);
    const { status, ...p } = result;

    // Call the gameService to add this result to the current room in order to be used
    // during the current round.
    gameService.storeProcessedImage(roomId, p);

    res.json({ message: "Image processed successfully!" });
  },
);

// Roomless variant for the standalone /line-art playground. Runs the same edge
// pipeline as the in-game reveal, but hands the contours + final render straight
// back to the caller
imageRouter.post("/sketch", uploadSingle("linarov-file"), async (req, res) => {
  const uploadedFile = req.file;

  if (!uploadedFile) {
    res.status(400).json({ message: "No image file provided!" });
    return;
  }

  try {
    const result = await processImage(uploadedFile.buffer, {
      mode: "linarov",
      algorithm: "informative",
      roomId: "",
    });

    // Drop the transport-level status flag; the client only needs the sketch.
    const { status, ...sketch } = result;
    res.json(sketch);

    // Analytics: captured server-side since the request already lands here.
    // Fire-and-forget so it never delays the sketch response.
    void recordEvent(req, res, {
      eventType: "linarov_sketch",
      brand: "linarov",
    });
  } catch (err) {
    console.error("Sketch processing failed:", err);
    res.status(502).json({ message: "Failed to process image" });
  }
});

export default imageRouter;
