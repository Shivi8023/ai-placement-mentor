import { Router } from "express";
import {
          getMyProgressSummary,
          toggleTopicCompletion,
} from "../controllers/progress.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

router.get("/my-summary", getMyProgressSummary);
router.post("/toggle/:topicId", toggleTopicCompletion);

export default router;