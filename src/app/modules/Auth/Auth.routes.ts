import express from "express";

import { authenticate } from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { AuthController } from "./Auth.controller";
import { AuthValidation } from "./Auth.validation";

const router = express.Router();

router.post(
  "/login",
  validateRequest(AuthValidation.loginSchema),
  AuthController.loginUser
);

router.post("/logout", authenticate, AuthController.logoutUser);

router.get("/me", authenticate, AuthController.getMyProfile);

router.get("/:id", authenticate, AuthController.getSingleUser);

router.patch(
  "/change-password",
  authenticate,
  validateRequest(AuthValidation.changePasswordSchema),
  AuthController.changePassword
);

router.post(
  "/forgot-password",
  validateRequest(AuthValidation.forgotPasswordSchema),
  AuthController.forgotPassword
);

router.post(
  "/resend-otp",
  validateRequest(AuthValidation.resendOtpSchema),
  AuthController.resendOtp
);

router.post(
  "/verify-otp",
  validateRequest(AuthValidation.verifyOtpSchema),
  AuthController.verifyOtp
);

router.post(
  "/reset-password",
  validateRequest(AuthValidation.resetPasswordSchema),
  AuthController.resetPassword
);

export const authRoutes = router;


