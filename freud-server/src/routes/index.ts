import { Router } from "express";
import imageRouter from "./image";
import pixvealRouter from "./pixveal";

const router = Router();

router.use("/images", imageRouter);
router.use("/pixveal", pixvealRouter);

export default router;
