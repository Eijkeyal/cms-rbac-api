import express from "express";
import {
  createArticle,
  getArticles,
  getArticleById,
  updateArticle,
  deleteArticle,
  submitArticle,
  approveArticle,
  rejectArticle,
  publishArticle,
  archiveArticle,
} from "../controllers/articleController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import {
  hasRole,
  hasPermission,
  isArticleOwner,
} from "../middleware/authorizeRole.js";

const router = express.Router();

router.post(
  "/",
  authenticate,
  hasRole("USER", "EDITOR", "SUPER_ADMIN"),
  createArticle,
);

router.get("/", authenticate, getArticles);

router.get("/:id", authenticate, getArticleById);

router.put("/:id", authenticate, isArticleOwner, updateArticle);

router.delete("/:id", authenticate, isArticleOwner, deleteArticle);

router.patch("/:id/submit", authenticate, isArticleOwner, submitArticle);

router.patch(
  "/:id/approve",
  authenticate,
  hasRole("SUPER_ADMIN", "EDITOR"),
  hasPermission("APPROVE_ARTICLES"),
  approveArticle,
);

router.patch(
  "/:id/reject",
  authenticate,
  hasRole("SUPER_ADMIN", "EDITOR"),
  hasPermission("REJECT_ARTICLES"),
  rejectArticle,
);

router.patch(
  "/:id/publish",
  authenticate,
  hasRole("SUPER_ADMIN", "EDITOR"),
  hasPermission("PUBLISH_ARTICLES"),
  publishArticle,
);

router.patch(
  "/:id/archive",
  authenticate,
  hasRole("SUPER_ADMIN", "EDITOR"),
  hasPermission("ARCHIVE_ARTICLES"),
  archiveArticle,
);

export default router;
