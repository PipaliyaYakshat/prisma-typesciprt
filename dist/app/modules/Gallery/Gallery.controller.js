"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GalleryController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const Gallery_service_1 = require("./Gallery.service");
const createGallery = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Gallery_service_1.galleryService.createGallery(req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Gallery item created successfully',
        data: result,
    });
});
const getAllGalleries = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Gallery_service_1.galleryService.getAllGalleries({
        userId: req.query.userId || undefined,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Gallery items retrieved successfully',
        data: result,
    });
});
const getMyGalleries = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Gallery_service_1.galleryService.getMyGalleries(requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Gallery items retrieved successfully',
        data: result,
    });
});
const getAllGalleriesByUserId = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Gallery_service_1.galleryService.getAllGalleriesByUserId(req.params.userId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Gallery items retrieved successfully',
        data: result,
    });
});
const getGalleryById = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Gallery_service_1.galleryService.getGalleryById(req.params.id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Gallery item retrieved successfully',
        data: result,
    });
});
const updateGallery = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Gallery_service_1.galleryService.updateGallery(req.params.id, req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Gallery item updated successfully',
        data: result,
    });
});
const deleteGallery = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Gallery_service_1.galleryService.deleteGallery(req.params.id, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Gallery item deleted successfully',
        data: result,
    });
});
exports.GalleryController = {
    createGallery,
    getAllGalleries,
    getMyGalleries,
    getAllGalleriesByUserId,
    getGalleryById,
    updateGallery,
    deleteGallery,
};
