"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FollowController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const Follow_service_1 = require("./Follow.service");
const sendRequest = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Follow_service_1.followService.sendFollowRequest(req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Follow request sent successfully',
        data: result,
    });
});
const acceptRequest = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Follow_service_1.followService.acceptFollowRequest(req.params.id, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Follow request accepted successfully',
        data: result,
    });
});
const rejectRequest = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Follow_service_1.followService.rejectFollowRequest(req.params.id, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Follow request rejected successfully',
        data: result,
    });
});
const getAllPendingRequests = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Follow_service_1.followService.getAllPendingRequests(requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Pending requests retrieved successfully',
        data: result,
    });
});
const getFollowersListByUserId = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Follow_service_1.followService.getFollowersListByUserId(req.params.userId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Followers list retrieved successfully',
        data: result,
    });
});
const getFollowingListByUserId = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Follow_service_1.followService.getFollowingListByUserId(req.params.userId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Following list retrieved successfully',
        data: result,
    });
});
const getAllPendingRequestsCount = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Follow_service_1.followService.getAllPendingRequestsCount(requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Pending requests count retrieved successfully',
        data: result,
    });
});
const getAllFollowersCount = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Follow_service_1.followService.getAllFollowersCount(req.params.userId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Followers count retrieved successfully',
        data: result,
    });
});
const getFollowersList = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Follow_service_1.followService.getFollowersList(requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Followers list retrieved successfully',
        data: result,
    });
});
const getFollowingList = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Follow_service_1.followService.getFollowingList(requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Following list retrieved successfully',
        data: result,
    });
});
const deleteFollowRequest = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Follow_service_1.followService.deleteFollowRequest(req.params.id, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Follow request deleted successfully',
        data: result,
    });
});
exports.FollowController = {
    sendRequest,
    acceptRequest,
    rejectRequest,
    getAllPendingRequests,
    getFollowersListByUserId,
    getFollowingListByUserId,
    getAllPendingRequestsCount,
    getAllFollowersCount,
    getFollowersList,
    getFollowingList,
    deleteFollowRequest,
};
