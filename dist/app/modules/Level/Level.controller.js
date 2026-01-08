"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LevelController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const Level_service_1 = require("./Level.service");
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const createLevel = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Level_service_1.levelService.createLevel(req.body, {
        id: req.user.id,
        role: req.user.role,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Level created successfully',
        data: result,
    });
});
const getLevelList = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Level_service_1.levelService.getLevelList();
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Levels retrieved successfully',
        data: result,
    });
});
const getLevelById = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Level_service_1.levelService.getLevelById(req.params.id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Level retrieved successfully',
        data: result,
    });
});
const updateLevel = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Level_service_1.levelService.updateLevel(req.params.id, req.body, {
        id: req.user.id,
        role: req.user.role,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Level updated successfully',
        data: result,
    });
});
const deleteLevel = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Level_service_1.levelService.deleteLevel(req.params.id, {
        id: req.user.id,
        role: req.user.role,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Level deleted successfully',
        data: result,
    });
});
exports.LevelController = {
    createLevel,
    getLevelList,
    getLevelById,
    updateLevel,
    deleteLevel,
};
