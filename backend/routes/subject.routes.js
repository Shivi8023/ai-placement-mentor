import { Router } from "express";
import {
          createSubject,
          deleteSubject,
          getAllSubjects,
          getSubjectBySlug,
          updateSubject,
} from "../controllers/subject.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();

// Sabhi logged-in users (Student, Creator, Admin) subjects dekh sakte hain
router.get("/", verifyJWT, getAllSubjects);
router.get("/:slug", verifyJWT, getSubjectBySlug);

// Sirf Admin hi Subject create, update, aur delete kar sakta hai
router.post("/", verifyJWT, authorizeRoles("admin"), createSubject);
router.patch("/:id", verifyJWT, authorizeRoles("admin"), updateSubject);
router.delete("/:id", verifyJWT, authorizeRoles("admin"), deleteSubject);

export default router;