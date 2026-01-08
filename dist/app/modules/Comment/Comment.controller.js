"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const Comment_service_1 = require("./Comment.service");
const createComment = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Comment_service_1.commentService.createComment(req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Comment created successfully',
        data: result,
    });
});
const getCommentById = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Comment_service_1.commentService.getCommentById(req.params.id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Comment retrieved successfully',
        data: result,
    });
});
const getCommentsByPostId = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Comment_service_1.commentService.getCommentsByPostId(req.params.postId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Comments retrieved successfully',
        data: result,
    });
});
const updateComment = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Comment_service_1.commentService.updateComment(req.params.id, req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Comment updated successfully',
        data: result,
    });
});
const deleteComment = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Comment_service_1.commentService.deleteComment(req.params.id, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Comment deleted successfully',
        data: result,
    });
});
exports.CommentController = {
    createComment,
    getCommentById,
    getCommentsByPostId,
    updateComment,
    deleteComment,
};
