import { Router } from "express";
import {
          createContent,
          deleteContent,
          getAllContentForAdmin,
          getApprovedTopicContent,
          getMySubmissions,
          reviewContent,
} from "../controllers/content.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { upload } from "../middleware/upload.middleware.js";

const router = Router();

// Student & all logged-in users: Fetch approved learning content for a topic
router.get("/topic/:topicId", verifyJWT, getApprovedTopicContent);

// Creator & Admin: Submit new content (supports optional video + thumbnail file uploads)
router.post(
  "/",
  verifyJWT,
  authorizeRoles("creator", "admin"),
  upload.fields([
    { name: "video", maxCount: 1 },
    { name: "thumbnail", maxCount: 1 },
  ]),
  createContent
);

// Creator: View own submissions & approval status
router.get(
  "/my-submissions",
  verifyJWT,
  authorizeRoles("creator", "admin"),
  getMySubmissions
);

// Admin Only: Moderation queue & approval/rejection
router.get(
  "/admin/all",
  verifyJWT,
  authorizeRoles("admin"),
  getAllContentForAdmin
);

router.patch(
  "/:id/review",
  verifyJWT,
  authorizeRoles("admin"),
  reviewContent
);

// Creator (own) or Admin: Delete content
router.delete("/:id", verifyJWT, deleteContent);

export default router;