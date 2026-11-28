import { Router } from "express";
import {
          createQuizQuestion,
          getAllQuizForAdmin,
          getTopicQuiz,
          reviewQuizQuestion,
          submitTopicQuiz,
} from "../controllers/quiz.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";

const router = Router();

// Inline role-check middleware (uses req.user set by verifyJWT)
const checkRole = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: "Access denied: Insufficient permissions.",
    });
  }
  next();
};

router.use(verifyJWT);

router.get("/topic/:topicId", getTopicQuiz);
router.post("/submit/:topicId", submitTopicQuiz);
router.post("/questions", checkRole("creator", "admin"), createQuizQuestion);
router.get("/admin/all", checkRole("admin"), getAllQuizForAdmin);
router.patch("/admin/review/:id", checkRole("admin"), reviewQuizQuestion);

export default router;