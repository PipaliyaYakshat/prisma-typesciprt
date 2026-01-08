"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportPostController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const ReportPost_service_1 = require("./ReportPost.service");
const createReportPost = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await ReportPost_service_1.reportPostService.createReportPost(req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Report created successfully',
        data: result,
    });
});
const getReportPostById = (0, catchAsync_1.default)(async (req, res) => {
    const result = await ReportPost_service_1.reportPostService.getReportPostById(req.params.id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Report retrieved successfully',
        data: result,
    });
});
const getAllReportsByPostId = (0, catchAsync_1.default)(async (req, res) => {
    const result = await ReportPost_service_1.reportPostService.getAllReportsByPostId(req.params.postId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Reports retrieved successfully',
        data: result,
    });
});
const updateReportPost = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await ReportPost_service_1.reportPostService.updateReportPost(req.params.id, req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Report updated successfully',
        data: result,
    });
});
const deleteReportPost = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await ReportPost_service_1.reportPostService.deleteReportPost(req.params.id, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Report deleted successfully',
        data: result,
    });
});
exports.ReportPostController = {
    createReportPost,
    getReportPostById,
    getAllReportsByPostId,
    updateReportPost,
    deleteReportPost,
};
