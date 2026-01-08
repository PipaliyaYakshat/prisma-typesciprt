"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProfessionalRequestController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const ProfessionalRequest_service_1 = require("./ProfessionalRequest.service");
const createProfessionalRequest = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await ProfessionalRequest_service_1.professionalRequestService.createProfessionalRequest(req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Professional request created successfully',
        data: result,
    });
});
const getProfessionalRequestList = (0, catchAsync_1.default)(async (req, res) => {
    const filters = {
        professionalId: req.query.professionalId || undefined,
        organizationId: (req.query.organizationId ||
            req.query.shopId) || undefined,
        status: req.query.status || undefined,
    };
    const result = await ProfessionalRequest_service_1.professionalRequestService.getProfessionalRequestList(filters);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Professional requests retrieved successfully',
        data: result,
    });
});
const getMyProfessionalRequests = (0, catchAsync_1.default)(async (req, res) => {
    const filters = {
        professionalId: req.user.role === 'PROFESSIONAL' ? req.user.id : undefined,
        organizationId: req.user.role !== 'PROFESSIONAL' ? req.user.id : undefined,
    };
    const result = await ProfessionalRequest_service_1.professionalRequestService.getProfessionalRequestList(filters);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Professional requests retrieved successfully',
        data: result,
    });
});
const getProfessionalRequestById = (0, catchAsync_1.default)(async (req, res) => {
    const result = await ProfessionalRequest_service_1.professionalRequestService.getProfessionalRequestById(req.params.id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Professional request retrieved successfully',
        data: result,
    });
});
const updateProfessionalRequestStatus = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await ProfessionalRequest_service_1.professionalRequestService.updateProfessionalRequestStatus(req.params.id, req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Professional request status updated successfully',
        data: result,
    });
});
const deleteProfessionalRequest = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await ProfessionalRequest_service_1.professionalRequestService.deleteProfessionalRequest(req.params.id, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Professional request deleted successfully',
        data: result,
    });
});
exports.ProfessionalRequestController = {
    createProfessionalRequest,
    getProfessionalRequestList,
    getMyProfessionalRequests,
    getProfessionalRequestById,
    updateProfessionalRequestStatus,
    deleteProfessionalRequest,
};
