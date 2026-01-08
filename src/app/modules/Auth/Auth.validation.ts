import { z } from "zod";

const loginSchema = z.object({
  body: z.object({
    email: z.string().min(1, "Email is required").email("Invalid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters long"),
  }),
});

const changePasswordSchema = z.object({
  body: z.object({
    oldPassword: z
      .string()
      .min(8, "Current password must be at least 8 characters long"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters long"),
  }),
});

const emailOnlySchema = z.object({
  body: z.object({
    email: z.string().min(1, "Email is required").email("Invalid email address"),
  }),
});

const verifyOtpSchema = z.object({
  body: z.object({
    email: z.string().min(1, "Email is required").email("Invalid email address"),
    otp: z
      .string()
      .min(6, "OTP must be 6 digits")
      .max(6, "OTP must be 6 digits")
      .regex(/^[0-9]+$/, "OTP must contain only digits"),
  }),
});

const resetPasswordSchema = z.object({
  body: z.object({
    email: z.string().min(1, "Email is required").email("Invalid email address"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters long"),
  }),
});

export const AuthValidation = {
  loginSchema,
  changePasswordSchema,
  forgotPasswordSchema: emailOnlySchema,
  resendOtpSchema: emailOnlySchema,
  verifyOtpSchema,
  resetPasswordSchema,
};


