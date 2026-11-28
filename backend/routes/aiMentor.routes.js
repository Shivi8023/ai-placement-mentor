import { Router } from "express";
import { chatWithPlacementMentor } from "../controllers/aiMentor.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";

const router = Router();

router.use(verifyJWT);
router.post("/chat", chatWithPlacementMentor);

export default router;