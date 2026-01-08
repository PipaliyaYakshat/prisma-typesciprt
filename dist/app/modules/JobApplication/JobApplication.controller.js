"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JobApplicationController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const JobApplication_service_1 = require("./JobApplication.service");
const createApplication = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await JobApplication_service_1.jobApplicationService.createApplication(req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Application submitted successfully',
        data: result,
    });
});
const getAllApplications = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await JobApplication_service_1.jobApplicationService.getAllApplications(requester, {
        postId: req.query.postId || undefined,
        candidateId: req.query.candidateId || undefined,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Applications retrieved successfully',
        data: result,
    });
});
const getMyApplications = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await JobApplication_service_1.jobApplicationService.getMyApplications(requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Applications retrieved successfully',
        data: result,
    });
});
const getApplicationsByPost = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await JobApplication_service_1.jobApplicationService.getApplicationsByPost(req.params.postId, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Applications retrieved successfully',
        data: result,
    });
});
const getApplicationById = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await JobApplication_service_1.jobApplicationService.getApplicationById(req.params.id, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Application retrieved successfully',
        data: result,
    });
});
const updateApplication = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await JobApplication_service_1.jobApplicationService.updateApplication(req.params.id, req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Application updated successfully',
        data: result,
    });
});
const deleteApplication = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await JobApplication_service_1.jobApplicationService.deleteApplication(req.params.id, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Application deleted successfully',
        data: result,
    });
});
exports.JobApplicationController = {
    createApplication,
    getAllApplications,
    getMyApplications,
    getApplicationsByPost,
    getApplicationById,
    updateApplication,
    deleteApplication,
};
