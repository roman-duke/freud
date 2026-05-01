import { Router } from "express";
import imageRouter from "./image";

const router = Router();

router.use("/images", imageRouter);

export default router;
