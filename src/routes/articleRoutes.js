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

// ============================================
// USER Routes
// ============================================

// Create article - Any authenticated user
router.post(
  "/",
  authenticate,
  hasRole("USER", "EDITOR", "SUPER_ADMIN"),
  createArticle,
);

// Get articles - Role-based access in controller
router.get("/", authenticate, getArticles);

// Get article by ID - Role-based access in controller
router.get("/:id", authenticate, getArticleById);

// Update article - Owner only (or EDITOR with permission)
router.put("/:id", authenticate, isArticleOwner, updateArticle);

// Delete article - Owner only (or SUPER_ADMIN)
router.delete("/:id", authenticate, isArticleOwner, deleteArticle);

// Submit for review - Owner only
router.patch("/:id/submit", authenticate, isArticleOwner, submitArticle);

// ============================================
// EDITOR Routes (Require specific permissions)
// ============================================

// Approve article - EDITOR with APPROVE_ARTICLES permission
router.patch(
  "/:id/approve",
  authenticate,
  hasRole("SUPER_ADMIN", "EDITOR"),  // ✅ Added role check
  hasPermission("APPROVE_ARTICLES"),
  approveArticle,
);

// Reject article - EDITOR with REJECT_ARTICLES permission
router.patch(
  "/:id/reject",
  authenticate,
  hasRole("SUPER_ADMIN", "EDITOR"),  // ✅ Added role check
  hasPermission("REJECT_ARTICLES"),
  rejectArticle,
);

// Publish article - EDITOR with PUBLISH_ARTICLES permission
router.patch(
  "/:id/publish",
  authenticate,
  hasRole("SUPER_ADMIN", "EDITOR"),  // ✅ Added role check
  hasPermission("PUBLISH_ARTICLES"),
  publishArticle,
);

// Archive article - EDITOR with ARCHIVE_ARTICLES permission
router.patch(
  "/:id/archive",
  authenticate,
  hasRole("SUPER_ADMIN", "EDITOR"),  // ✅ Added role check
  hasPermission("ARCHIVE_ARTICLES"),
  archiveArticle,
);

export default router;