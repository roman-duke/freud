import { Router } from "express";
import multer from "multer";
import { processImage } from "../services/image";
import { validate } from "../middleware";
import { processImageSchema } from "../schemas/image";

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
    const uploadedFile = req.file;

    if (!uploadedFile) {
      res.status(400).json({ message: "No image file provided!" });
      return;
    }

    const processedImg = await processImage(uploadedFile.buffer, req.body);
  },
);

export default imageRouter;
