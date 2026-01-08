"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResumeController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const Resume_service_1 = require("./Resume.service");
const createResume = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Resume_service_1.resumeService.createResume(req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Resume created successfully',
        data: result,
    });
});
const getResumeList = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Resume_service_1.resumeService.getResumeList({
        userId: req.query.userId || undefined,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Resumes retrieved successfully',
        data: result,
    });
});
const getResumeByUserId = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Resume_service_1.resumeService.getResumeByUserId(req.params.userId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Resume retrieved successfully',
        data: result,
    });
});
const getMyResume = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Resume_service_1.resumeService.getMyResume(requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Resume retrieved successfully',
        data: result,
    });
});
const getResumeById = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Resume_service_1.resumeService.getResumeById(req.params.id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Resume retrieved successfully',
        data: result,
    });
});
const updateResume = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Resume_service_1.resumeService.updateResume(req.params.id, req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Resume updated successfully',
        data: result,
    });
});
const deleteResume = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Resume_service_1.resumeService.deleteResume(req.params.id, {
        id: req.user.id,
        role: req.user.role,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Resume deleted successfully',
        data: result,
    });
});
exports.ResumeController = {
    createResume,
    getResumeList,
    getResumeByUserId,
    getMyResume,
    getResumeById,
    updateResume,
    deleteResume,
};
