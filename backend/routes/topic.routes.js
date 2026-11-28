import { Router } from "express";
import {
          createTopic,
          deleteTopic,
          getTopics,
          updateTopic,
} from "../controllers/topic.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();

router.get("/", verifyJWT, getTopics);

// Admin only routes
router.post("/", verifyJWT, authorizeRoles("admin"), createTopic);
router.patch("/:id", verifyJWT, authorizeRoles("admin"), updateTopic);
router.delete("/:id", verifyJWT, authorizeRoles("admin"), deleteTopic);

export default router;