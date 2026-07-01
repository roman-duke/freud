import { Router } from "express";
import multer from "multer";
import { processImage } from "../services/image";
import { validate } from "../middleware";
import { processImageSchema } from "../schemas/image";
import { gameService } from "../services/game";

const inMemoryStorage = multer.memoryStorage();
const fileUpload = multer({
  storage: inMemoryStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // Put a cap of 5MB for now
  },
});

const imageRouter = Router();

imageRouter.post(
  "/processImage",
  fileUpload.single("linarov-file"),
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

export default imageRouter;
