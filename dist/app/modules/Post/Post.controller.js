"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const Post_service_1 = require("./Post.service");
const createPost = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Post_service_1.postService.createPost(req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Post created successfully',
        data: result,
    });
});
const getAllPosts = (0, catchAsync_1.default)(async (_req, res) => {
    const result = await Post_service_1.postService.getAllPosts();
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Posts retrieved successfully',
        data: result,
    });
});
const getJobPosts = (0, catchAsync_1.default)(async (_req, res) => {
    const result = await Post_service_1.postService.getJobPosts();
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Job posts retrieved successfully',
        data: result,
    });
});
const getMyPosts = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Post_service_1.postService.getPostsByUserId(req.user.id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'My posts retrieved successfully',
        data: result,
    });
});
const getPostsByUserId = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Post_service_1.postService.getPostsByUserId(req.params.userId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'User posts retrieved successfully',
        data: result,
    });
});
const getPostById = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Post_service_1.postService.getPostById(req.params.id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Post retrieved successfully',
        data: result,
    });
});
const updatePost = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Post_service_1.postService.updatePost(req.params.id, req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Post updated successfully',
        data: result,
    });
});
const deletePost = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Post_service_1.postService.deletePost(req.params.id, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Post deleted successfully',
        data: result,
    });
});
exports.PostController = {
    createPost,
    getAllPosts,
    getJobPosts,
    getMyPosts,
    getPostsByUserId,
    getPostById,
    updatePost,
    deletePost,
};
