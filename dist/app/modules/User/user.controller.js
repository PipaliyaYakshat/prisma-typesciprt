"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const user_services_1 = require("./user.services");
const createUser = (0, catchAsync_1.default)(async (req, res) => {
    const result = await user_services_1.userService.createUser(req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: "User registered successfully!",
        data: result,
    });
});
const getUsers = (0, catchAsync_1.default)(async (req, res) => {
    const { page, limit } = req.query;
    const result = await user_services_1.userService.getUsers({
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Users retrieved successfully!",
        data: result.data,
        meta: result.meta,
    });
});
const setRole = (0, catchAsync_1.default)(async (req, res) => {
    const userId = req.user?.id;
    const { role } = req.body;
    if (!userId) {
        return res.status(http_status_1.default.UNAUTHORIZED).json({
            success: false,
            message: "User not authenticated",
        });
    }
    const result = await user_services_1.userService.setRole(userId, role);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "User role updated successfully!",
        data: result,
    });
});
const zipCodeToLatLong = (0, catchAsync_1.default)(async (req, res) => {
    const { zipCode } = req.query;
    const result = await user_services_1.userService.ZipCodeToLatLong(zipCode);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Location data retrieved successfully!",
        data: result,
    });
});
const getLatLong = (0, catchAsync_1.default)(async (req, res) => {
    const { postcode } = req.query;
    const result = await user_services_1.userService.getLatLong(postcode);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Location data retrieved successfully!",
        data: result,
    });
});
const toggleVisibility = (0, catchAsync_1.default)(async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
        return res.status(http_status_1.default.UNAUTHORIZED).json({
            success: false,
            message: "User not authenticated",
        });
    }
    const result = await user_services_1.userService.toggleVisibility(userId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "User visibility toggled successfully!",
        data: result,
    });
});
const updateProfile = (0, catchAsync_1.default)(async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
        return res.status(http_status_1.default.UNAUTHORIZED).json({
            success: false,
            message: "User not authenticated",
        });
    }
    const result = await user_services_1.userService.updateProfile(userId, req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Profile updated successfully!",
        data: result,
    });
});
const updateOrganization = (0, catchAsync_1.default)(async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
        return res.status(http_status_1.default.UNAUTHORIZED).json({
            success: false,
            message: "User not authenticated",
        });
    }
    const result = await user_services_1.userService.updateOrganization(userId, req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Organization updated successfully!",
        data: result,
    });
});
const getAllShop = (0, catchAsync_1.default)(async (req, res) => {
    const { page, limit } = req.query;
    const result = await user_services_1.userService.getAllShop({
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Shops retrieved successfully!",
        data: result.data,
        meta: result.meta,
    });
});
const getAllSchool = (0, catchAsync_1.default)(async (req, res) => {
    const { page, limit } = req.query;
    const result = await user_services_1.userService.getAllSchool({
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Schools retrieved successfully!",
        data: result.data,
        meta: result.meta,
    });
});
const getAllOrganization = (0, catchAsync_1.default)(async (req, res) => {
    const { page, limit } = req.query;
    const result = await user_services_1.userService.getAllOrganization({
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Organizations retrieved successfully!",
        data: result.data,
        meta: result.meta,
    });
});
const getStudentCountBasedOnProgress = (0, catchAsync_1.default)(async (req, res) => {
    const requester = req.user ? { id: req.user.id, role: req.user.role } : undefined;
    const result = await user_services_1.userService.getStudentCountBasedOnProgress(requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Student count by progress retrieved successfully!",
        data: result,
    });
});
const getAllStudentBySchool = (0, catchAsync_1.default)(async (req, res) => {
    const { schoolId, page, limit } = req.query;
    const requester = req.user ? { id: req.user.id, role: req.user.role } : undefined;
    const result = await user_services_1.userService.getAllStudentBySchool({
        schoolId: schoolId,
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
    }, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Students by school retrieved successfully!",
        data: result.data,
        meta: result.meta,
    });
});
const getAllUserBaseOrganizations = (0, catchAsync_1.default)(async (req, res) => {
    const { page, limit } = req.query;
    const result = await user_services_1.userService.getAllUserBaseOrganizations({
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Users based on organizations retrieved successfully!",
        data: result.data,
        meta: result.meta,
    });
});
exports.userController = {
    createUser,
    getUsers,
    setRole,
    zipCodeToLatLong,
    getLatLong,
    toggleVisibility,
    updateProfile,
    updateOrganization,
    getAllShop,
    getAllSchool,
    getAllOrganization,
    getStudentCountBasedOnProgress,
    getAllStudentBySchool,
    getAllUserBaseOrganizations,
};
