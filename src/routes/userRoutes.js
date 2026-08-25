import express from "express";
import {
  getUsers,
  getUserById,
  createEditor,
  updateUser,
  deleteUser,
  deactivateUser,
} from "../controllers/userController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { hasRole } from "../middleware/authorizeRole.js";
import validate from "../middleware/validate.js";
import {
  createEditorSchema,
  updateUserSchema,
} from "../validators/userValidator.js";

const router = express.Router();

router.use(authenticate);
router.use(hasRole("SUPER_ADMIN"));

router.get("/", getUsers);
router.get("/:id", getUserById);
router.post("/editors", validate(createEditorSchema), createEditor);
router.put("/:id", validate(updateUserSchema), updateUser);
router.patch("/:id/deactivate", deactivateUser);
router.delete("/:id", deleteUser);

export default router;
