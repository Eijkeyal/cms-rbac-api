import express from "express";
import {
  register,
  verifyOTP,
  resendOTP,
  login,
  refreshToken,
  logout,
} from "../controllers/authController.js";
import {
  registerSchema,
  loginSchema,
  otpSchema,
  emailSchema,
  refreshTokenSchema,
} from "../validators/authValidator.js";
import validate from "../middleware/validate.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", validate(registerSchema), register);
router.post("/verify-otp", validate(otpSchema), verifyOTP);
router.post("/resend-otp", validate(emailSchema), resendOTP);
router.post("/login", validate(loginSchema), login);
router.post("/refresh-token", validate(refreshTokenSchema), refreshToken);
router.post("/logout", logout);

router.get("/me", authenticate, (req, res) => {
  const { password, otp, otpExpiresAt, ...safeUser } = req.user;

  res.status(200).json({
    message: "Authenticated successfully",
    user: safeUser,
  });
});
export default router;
