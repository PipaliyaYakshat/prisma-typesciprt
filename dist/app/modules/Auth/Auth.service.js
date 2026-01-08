"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const client_1 = require("@prisma/client");
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const ApiErrors_1 = __importDefault(require("../../../errors/ApiErrors"));
const jwtHelpers_1 = require("../../../helpars/jwtHelpers");
const config_1 = __importDefault(require("../../../config"));
const emailSender_1 = __importDefault(require("../../../shared/emailSender"));
const authUserSelect = {
    id: true,
    fullName: true,
    email: true,
    role: true,
    profileImage: true,
    coverImage: true,
    status: true,
    isBlocked: true,
    isDeleted: true,
    isViewed: true,
    isCompleteProfile: true,
    createdAt: true,
    updatedAt: true,
    isOtpVerified: true,
};
const OTP_EXP_MINUTES = Number(process.env.OTP_EXP_MINUTES || 10);
const generateOtp = () => (Math.floor(100000 + Math.random() * 900000)).toString();
const getExpiryDate = (minutes) => new Date(Date.now() + minutes * 60 * 1000);
const sendOtpEmail = async (email, otp) => {
    const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6;">
      <p>Hi,</p>
      <p>You requested to reset your PrettyRini account password.</p>
      <p style="font-size: 18px;">Use the OTP below to proceed:</p>
      <p style="font-size: 28px; font-weight: bold; letter-spacing: 4px;">${otp}</p>
      <p>This OTP expires in ${OTP_EXP_MINUTES} minute(s).</p>
      <p>If you did not request a password reset, you can safely ignore this email.</p>
      <p>Best regards,<br/>The PrettyRini Team</p>
    </div>
  `;
    await (0, emailSender_1.default)(email, html, "PrettyRini Password Reset OTP");
};
const loginUser = async (payload) => {
    const { email, password, fcmToken } = payload;
    const user = await prisma_1.default.user.findUnique({ where: { email } });
    if (!user || !user.password) {
        throw new ApiErrors_1.default(http_status_1.default.UNAUTHORIZED, "Invalid email or password");
    }
    if (user.isDeleted) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, "Account has been deleted");
    }
    if (user.isBlocked || user.status === client_1.UserStatus.BLOCKED) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, "Account is blocked");
    }
    const isMatch = await bcrypt_1.default.compare(password, user.password);
    if (!isMatch) {
        throw new ApiErrors_1.default(http_status_1.default.UNAUTHORIZED, "Invalid email or password");
    }
    const updatedUser = await prisma_1.default.user.update({
        where: { id: user.id },
        data: {
            status: client_1.UserStatus.ACTIVE,
            ...(fcmToken ? { fcmToken } : {}),
        },
    });
    const token = jwtHelpers_1.jwtHelpers.generateToken({
        sub: updatedUser.id,
        email: updatedUser.email,
        role: updatedUser.role,
    });
    const { password: _password, otp: _otp, expirationOtp: _expirationOtp, ...userWithoutSensitive } = updatedUser;
    return {
        token,
        user: userWithoutSensitive,
    };
};
const logoutUser = async (userId) => {
    const user = await prisma_1.default.user.findUnique({ where: { id: userId } });
    if (!user || user.isDeleted) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "User not found");
    }
    if (user.isBlocked || user.status === client_1.UserStatus.BLOCKED) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, "Account is blocked");
    }
    await prisma_1.default.user.update({
        where: { id: userId },
        data: {
            status: client_1.UserStatus.INACTIVE,
            fcmToken: "",
        },
    });
    return { loggedOut: true };
};
const getMyProfile = async (userId) => {
    const user = await prisma_1.default.user.findUnique({
        where: { id: userId },
        select: authUserSelect,
    });
    if (!user || user.isDeleted) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "User not found");
    }
    return user;
};
const getSingleUser = async (userId) => {
    const user = await prisma_1.default.user.findUnique({
        where: { id: userId },
        select: authUserSelect,
    });
    if (!user || user.isDeleted) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "User not found");
    }
    return user;
};
const changePassword = async (userId, payload) => {
    const { oldPassword, newPassword } = payload;
    const user = await prisma_1.default.user.findUnique({ where: { id: userId } });
    if (!user || user.isDeleted) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "User not found");
    }
    if (!user.password) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, "Password not set for this account");
    }
    const isMatch = await bcrypt_1.default.compare(oldPassword, user.password);
    if (!isMatch) {
        throw new ApiErrors_1.default(http_status_1.default.UNAUTHORIZED, "Current password is incorrect");
    }
    if (oldPassword === newPassword) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, "New password must be different from the current password");
    }
    const hashedPassword = await bcrypt_1.default.hash(newPassword, config_1.default.bcrypt_salt_rounds || 10);
    await prisma_1.default.user.update({
        where: { id: userId },
        data: { password: hashedPassword },
    });
    return { updated: true };
};
const persistOtpForUser = async (email) => {
    const user = await prisma_1.default.user.findUnique({ where: { email } });
    if (!user) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "User not found");
    }
    const otp = generateOtp();
    const expiresAt = getExpiryDate(OTP_EXP_MINUTES);
    await prisma_1.default.user.update({
        where: { id: user.id },
        data: {
            otp: Number(otp),
            expirationOtp: expiresAt,
            isOtpVerified: false,
        },
    });
    let emailSent = true;
    try {
        await sendOtpEmail(email, otp);
    }
    catch (error) {
        emailSent = false;
        console.error("Failed to send OTP email:", error);
    }
    return { emailSent };
};
const forgotPassword = async (email) => {
    return persistOtpForUser(email);
};
const resendOtp = async (email) => {
    return persistOtpForUser(email);
};
const verifyOtp = async (payload) => {
    const { email, otp } = payload;
    const user = await prisma_1.default.user.findUnique({ where: { email } });
    if (!user) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "User not found");
    }
    if (!user.otp || !user.expirationOtp) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, "No OTP found for this user");
    }
    if (Number(otp) !== user.otp) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, "Invalid OTP");
    }
    if (user.expirationOtp <= new Date()) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, "OTP has expired");
    }
    await prisma_1.default.user.update({
        where: { id: user.id },
        data: {
            isOtpVerified: true,
            otp: null,
            expirationOtp: null,
        },
    });
    return { verified: true };
};
const resetPassword = async (payload) => {
    const { email, newPassword } = payload;
    const user = await prisma_1.default.user.findUnique({ where: { email } });
    if (!user) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "User not found");
    }
    if (!user.isOtpVerified) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, "OTP not verified");
    }
    const hashedPassword = await bcrypt_1.default.hash(newPassword, config_1.default.bcrypt_salt_rounds || 10);
    await prisma_1.default.user.update({
        where: { id: user.id },
        data: {
            password: hashedPassword,
            otp: null,
            expirationOtp: null,
            isOtpVerified: false,
        },
    });
    return { reset: true };
};
exports.authService = {
    loginUser,
    logoutUser,
    getMyProfile,
    getSingleUser,
    changePassword,
    forgotPassword,
    resendOtp,
    verifyOtp,
    resetPassword,
};
