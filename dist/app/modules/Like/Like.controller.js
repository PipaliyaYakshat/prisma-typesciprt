"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LikeController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const Like_service_1 = require("./Like.service");
const toggleLike = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id };
    const { postId } = req.params;
    const result = await Like_service_1.likeService.toggleLike(postId, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: result.liked ? 'Post liked' : 'Like removed',
        data: result,
    });
});
const getAllMyLikeIds = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id };
    const result = await Like_service_1.likeService.getAllMyLikeIds(requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'My liked post ids retrieved successfully',
        data: result,
    });
});
const getLikeByPostId = (0, catchAsync_1.default)(async (req, res) => {
    const { postId } = req.params;
    const result = await Like_service_1.likeService.getLikeByPostId(postId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Post likes retrieved successfully',
        data: result,
    });
});
exports.LikeController = {
    toggleLike,
    getAllMyLikeIds,
    getLikeByPostId,
};
