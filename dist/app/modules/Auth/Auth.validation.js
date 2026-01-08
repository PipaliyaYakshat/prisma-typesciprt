"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthValidation = void 0;
const zod_1 = require("zod");
const loginSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().min(1, "Email is required").email("Invalid email address"),
        password: zod_1.z
            .string()
            .min(8, "Password must be at least 8 characters long"),
    }),
});
const changePasswordSchema = zod_1.z.object({
    body: zod_1.z.object({
        oldPassword: zod_1.z
            .string()
            .min(8, "Current password must be at least 8 characters long"),
        newPassword: zod_1.z
            .string()
            .min(8, "New password must be at least 8 characters long"),
    }),
});
const emailOnlySchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().min(1, "Email is required").email("Invalid email address"),
    }),
});
const verifyOtpSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().min(1, "Email is required").email("Invalid email address"),
        otp: zod_1.z
            .string()
            .min(6, "OTP must be 6 digits")
            .max(6, "OTP must be 6 digits")
            .regex(/^[0-9]+$/, "OTP must contain only digits"),
    }),
});
const resetPasswordSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().min(1, "Email is required").email("Invalid email address"),
        newPassword: zod_1.z
            .string()
            .min(8, "New password must be at least 8 characters long"),
    }),
});
exports.AuthValidation = {
    loginSchema,
    changePasswordSchema,
    forgotPasswordSchema: emailOnlySchema,
    resendOtpSchema: emailOnlySchema,
    verifyOtpSchema,
    resetPasswordSchema,
};
