"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportUserController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const ReportUser_service_1 = require("./ReportUser.service");
const createReportUser = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await ReportUser_service_1.reportUserService.createReportUser(req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'User report created successfully',
        data: result,
    });
});
const getAllReportUsers = (0, catchAsync_1.default)(async (req, res) => {
    const result = await ReportUser_service_1.reportUserService.getAllReportUsers({
        reportedId: req.query.reportedId || undefined,
        reporterId: req.query.reporterId || undefined,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'User reports retrieved successfully',
        data: result,
    });
});
const getReportUserById = (0, catchAsync_1.default)(async (req, res) => {
    const result = await ReportUser_service_1.reportUserService.getReportUserById(req.params.id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'User report retrieved successfully',
        data: result,
    });
});
const updateReportUser = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await ReportUser_service_1.reportUserService.updateReportUser(req.params.id, req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'User report updated successfully',
        data: result,
    });
});
const deleteReportUser = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await ReportUser_service_1.reportUserService.deleteReportUser(req.params.id, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'User report deleted successfully',
        data: result,
    });
});
exports.ReportUserController = {
    createReportUser,
    getAllReportUsers,
    getReportUserById,
    updateReportUser,
    deleteReportUser,
};
