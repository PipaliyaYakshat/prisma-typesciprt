"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RisingStarController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const RisingStar_service_1 = require("./RisingStar.service");
const createRisingStar = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await RisingStar_service_1.risingStarService.createRisingStar(req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Rising star created successfully',
        data: result,
    });
});
const getAllRisingStars = (0, catchAsync_1.default)(async (req, res) => {
    const result = await RisingStar_service_1.risingStarService.getAllRisingStars({
        studentId: req.query.studentId || undefined,
        schoolId: req.query.schoolId || undefined,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Rising stars retrieved successfully',
        data: result,
    });
});
const getRisingStarById = (0, catchAsync_1.default)(async (req, res) => {
    const result = await RisingStar_service_1.risingStarService.getRisingStarById(req.params.id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Rising star retrieved successfully',
        data: result,
    });
});
const updateRisingStar = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await RisingStar_service_1.risingStarService.updateRisingStar(req.params.id, req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Rising star updated successfully',
        data: result,
    });
});
const deleteRisingStar = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await RisingStar_service_1.risingStarService.deleteRisingStar(req.params.id, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Rising star deleted successfully',
        data: result,
    });
});
exports.RisingStarController = {
    createRisingStar,
    getAllRisingStars,
    getRisingStarById,
    updateRisingStar,
    deleteRisingStar,
};
