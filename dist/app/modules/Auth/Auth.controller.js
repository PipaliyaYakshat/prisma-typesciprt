"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const Auth_service_1 = require("./Auth.service");
const loginUser = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Auth_service_1.authService.loginUser(req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Logged in successfully",
        data: result,
    });
});
const logoutUser = (0, catchAsync_1.default)(async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
        (0, sendResponse_1.default)(res, {
            statusCode: http_status_1.default.UNAUTHORIZED,
            success: false,
            message: "User not authenticated",
            data: null,
        });
        return;
    }
    await Auth_service_1.authService.logoutUser(userId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Logged out successfully",
    });
});
const getMyProfile = (0, catchAsync_1.default)(async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
        (0, sendResponse_1.default)(res, {
            statusCode: http_status_1.default.UNAUTHORIZED,
            success: false,
            message: "User not authenticated",
            data: null,
        });
        return;
    }
    const result = await Auth_service_1.authService.getMyProfile(userId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Profile retrieved successfully",
        data: result,
    });
});
const getSingleUser = (0, catchAsync_1.default)(async (req, res) => {
    const { id } = req.params;
    const result = await Auth_service_1.authService.getSingleUser(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "User retrieved successfully",
        data: result,
    });
});
const changePassword = (0, catchAsync_1.default)(async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
        (0, sendResponse_1.default)(res, {
            statusCode: http_status_1.default.UNAUTHORIZED,
            success: false,
            message: "User not authenticated",
            data: null,
        });
        return;
    }
    await Auth_service_1.authService.changePassword(userId, req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Password changed successfully"
    });
});
const forgotPassword = (0, catchAsync_1.default)(async (req, res) => {
    const { emailSent } = await Auth_service_1.authService.forgotPassword(req.body.email);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: emailSent
            ? "OTP sent to email"
            : "OTP generated but email failed to send. Please try again later",
        data: { emailSent },
    });
});
const resendOtp = (0, catchAsync_1.default)(async (req, res) => {
    const { emailSent } = await Auth_service_1.authService.resendOtp(req.body.email);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: emailSent
            ? "OTP resent successfully"
            : "OTP regenerated but email failed to send. Please try again later",
        data: { emailSent },
    });
});
const verifyOtp = (0, catchAsync_1.default)(async (req, res) => {
    await Auth_service_1.authService.verifyOtp(req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "OTP verified successfully",
    });
});
const resetPassword = (0, catchAsync_1.default)(async (req, res) => {
    await Auth_service_1.authService.resetPassword(req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Password reset successfully",
    });
});
exports.AuthController = {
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
