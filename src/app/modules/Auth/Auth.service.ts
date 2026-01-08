import httpStatus from "http-status";
import bcrypt from "bcrypt";
import { UserStatus } from "@prisma/client";

import prisma from "../../../shared/prisma";
import ApiError from "../../../errors/ApiErrors";
import { jwtHelpers } from "../../../helpars/jwtHelpers";
import config from "../../../config";
import emailSender from "../../../shared/emailSender";
import {
  LoginPayload,
  ChangePasswordPayload,
  ResetPasswordPayload,
  VerifyOtpPayload
} from './Auth.payload'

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
} as const;

const OTP_EXP_MINUTES = Number(process.env.OTP_EXP_MINUTES || 10);

const generateOtp = (): string => (Math.floor(100000 + Math.random() * 900000)).toString();

const getExpiryDate = (minutes: number): Date => new Date(Date.now() + minutes * 60 * 1000);

const sendOtpEmail = async (email: string, otp: string): Promise<void> => {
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

  await emailSender(email, html, "PrettyRini Password Reset OTP");
};

const loginUser = async (payload: LoginPayload) => {
  const { email, password, fcmToken } = payload;

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !user.password) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "Invalid email or password");
  }

  if (user.isDeleted) {
    throw new ApiError(httpStatus.FORBIDDEN, "Account has been deleted");
  }

  if (user.isBlocked || user.status === UserStatus.BLOCKED) {
    throw new ApiError(httpStatus.FORBIDDEN, "Account is blocked");
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "Invalid email or password");
  }

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: {
      status: UserStatus.ACTIVE,
      ...(fcmToken ? { fcmToken } : {}), 
    },
  });

  const token = jwtHelpers.generateToken({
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

const logoutUser = async (userId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user || user.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  if (user.isBlocked || user.status === UserStatus.BLOCKED) {
    throw new ApiError(httpStatus.FORBIDDEN, "Account is blocked");
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      status: UserStatus.INACTIVE,
      fcmToken: "",
    },
  });

  return { loggedOut: true };
};


const getMyProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: authUserSelect,
  });

  if (!user || user.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  return user;
};

const getSingleUser = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: authUserSelect,
  });

  if (!user || user.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  return user;
};

const changePassword = async (userId: string, payload: ChangePasswordPayload) => {
  const { oldPassword, newPassword } = payload;

  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user || user.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  if (!user.password) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Password not set for this account");
  }

  const isMatch = await bcrypt.compare(oldPassword, user.password);
  if (!isMatch) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "Current password is incorrect");
  }

  if (oldPassword === newPassword) {
    throw new ApiError(httpStatus.BAD_REQUEST, "New password must be different from the current password");
  }

  const hashedPassword = await bcrypt.hash(newPassword, config.bcrypt_salt_rounds || 10);

  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  });

  return { updated: true };
};

const persistOtpForUser = async (email: string) => {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  const otp = generateOtp();
  const expiresAt = getExpiryDate(OTP_EXP_MINUTES);

  await prisma.user.update({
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
  } catch (error) {
    emailSent = false;
    console.error("Failed to send OTP email:", error);
  }

  return { emailSent };
};

const forgotPassword = async (email: string) => {
  return persistOtpForUser(email);
};

const resendOtp = async (email: string) => {
  return persistOtpForUser(email);
};

const verifyOtp = async (payload: VerifyOtpPayload) => {
  const { email, otp } = payload;

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  if (!user.otp || !user.expirationOtp) {
    throw new ApiError(httpStatus.BAD_REQUEST, "No OTP found for this user");
  }

  if (Number(otp) !== user.otp) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Invalid OTP");
  }

  if (user.expirationOtp <= new Date()) {
    throw new ApiError(httpStatus.BAD_REQUEST, "OTP has expired");
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      isOtpVerified: true,
      otp: null,
      expirationOtp: null,
    },
  });

  return { verified: true };
};

const resetPassword = async (payload: ResetPasswordPayload) => {
  const { email, newPassword } = payload;

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  if (!user.isOtpVerified) {
    throw new ApiError(httpStatus.BAD_REQUEST, "OTP not verified");
  }

  const hashedPassword = await bcrypt.hash(newPassword, config.bcrypt_salt_rounds || 10);

  await prisma.user.update({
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

export const authService = {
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


