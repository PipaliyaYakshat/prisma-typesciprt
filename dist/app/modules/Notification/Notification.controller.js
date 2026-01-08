"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const Notification_service_1 = require("./Notification.service");
const sendSingle = (0, catchAsync_1.default)(async (req, res) => {
    const requesterId = req.user.id;
    const result = await Notification_service_1.notificationService.sendSingleNotification({
        title: req.body.title,
        body: req.body.body,
        receiverId: req.body.receiverId,
        senderId: requesterId,
        type: req.body.type,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Notification sent successfully',
        data: result,
    });
});
const sendMultiple = (0, catchAsync_1.default)(async (req, res) => {
    const requesterId = req.user.id;
    const result = await Notification_service_1.notificationService.sendMultipleNotifications({
        title: req.body.title,
        body: req.body.body,
        friendsIds: req.body.friendsIds,
        senderId: requesterId,
        type: req.body.type,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Notifications sent',
        data: result,
    });
});
const getMine = (0, catchAsync_1.default)(async (req, res) => {
    const list = await Notification_service_1.notificationService.getNotifications(req.user.id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Notifications retrieved',
        data: list,
    });
});
const getById = (0, catchAsync_1.default)(async (req, res) => {
    const item = await Notification_service_1.notificationService.getNotificationById(req.params.id, req.user.id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Notification retrieved',
        data: item,
    });
});
exports.NotificationController = {
    sendSingle,
    sendMultiple,
    getMine,
    getById,
};
