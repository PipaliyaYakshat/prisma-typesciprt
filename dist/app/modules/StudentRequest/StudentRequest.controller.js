"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StudentRequestController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const StudentRequest_service_1 = require("./StudentRequest.service");
const createStudentRequest = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await StudentRequest_service_1.studentRequestService.createStudentRequest(req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Student request created successfully',
        data: result,
    });
});
const getStudentRequestList = (0, catchAsync_1.default)(async (req, res) => {
    const filters = {
        studentId: req.query.studentId || undefined,
        schoolId: req.query.schoolId || undefined,
        status: req.query.status || undefined,
    };
    const result = await StudentRequest_service_1.studentRequestService.getStudentRequestList(filters);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Student requests retrieved successfully',
        data: result,
    });
});
const getMyStudentRequests = (0, catchAsync_1.default)(async (req, res) => {
    const filters = {
        studentId: req.user.role === 'STUDENT' ? req.user.id : undefined,
        schoolId: req.user.role === 'SCHOOL' ? req.user.id : undefined,
    };
    const result = await StudentRequest_service_1.studentRequestService.getStudentRequestList(filters);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Student requests retrieved successfully',
        data: result,
    });
});
const getStudentRequestById = (0, catchAsync_1.default)(async (req, res) => {
    const result = await StudentRequest_service_1.studentRequestService.getStudentRequestById(req.params.id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Student request retrieved successfully',
        data: result,
    });
});
const updateStudentRequest = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await StudentRequest_service_1.studentRequestService.updateStudentRequest(req.params.id, req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Student request updated successfully',
        data: result,
    });
});
const updateStudentRequestStatus = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await StudentRequest_service_1.studentRequestService.updateStudentRequestStatus(req.params.id, req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Student request status updated successfully',
        data: result,
    });
});
const deleteStudentRequest = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await StudentRequest_service_1.studentRequestService.deleteStudentRequest(req.params.id, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Student request deleted successfully',
        data: result,
    });
});
exports.StudentRequestController = {
    createStudentRequest,
    getStudentRequestList,
    getMyStudentRequests,
    getStudentRequestById,
    updateStudentRequest,
    updateStudentRequestStatus,
    deleteStudentRequest,
};
