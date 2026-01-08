"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const Admin_service_1 = require("./Admin.service");
const softDeleteUser = (0, catchAsync_1.default)(async (req, res) => {
    const { id } = req.params;
    const result = await Admin_service_1.adminService.softDeleteUserById(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "User deleted successfully",
        data: result,
    });
});
const blockUser = (0, catchAsync_1.default)(async (req, res) => {
    const { id } = req.params;
    const result = await Admin_service_1.adminService.blockUserById(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "User blocked successfully",
        data: result,
    });
});
const getAdminById = (0, catchAsync_1.default)(async (req, res) => {
    const { id } = req.params;
    const result = await Admin_service_1.adminService.findAdminById(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Admin retrieved successfully",
        data: result,
    });
});
const updateAdmin = (0, catchAsync_1.default)(async (req, res) => {
    const { id } = req.params;
    const payload = req.body;
    const result = await Admin_service_1.adminService.updateAdminById(id, payload);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Admin updated successfully",
        data: result,
    });
});
const deleteAdmin = (0, catchAsync_1.default)(async (req, res) => {
    const { id } = req.params;
    const result = await Admin_service_1.adminService.deleteAdminById(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Admin deleted successfully",
        data: result,
    });
});
const getPostAnalysis = (0, catchAsync_1.default)(async (req, res) => {
    const query = req.query;
    const result = await Admin_service_1.adminService.getPostAnalysis(query);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Post analysis retrieved successfully",
        data: result,
    });
});
const getUserSummary = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Admin_service_1.adminService.getUserSummary();
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "User summary retrieved successfully",
        data: result,
    });
});
exports.AdminController = {
    softDeleteUser,
    blockUser,
    getPostAnalysis,
    getUserSummary,
    getAdminById,
    updateAdmin,
    deleteAdmin,
};
