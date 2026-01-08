"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notifyUsers = exports.notifyUser = void 0;
const Notification_service_1 = require("../app/modules/Notification/Notification.service");
const notifyUser = async (payload) => {
    try {
        await Notification_service_1.notificationService.sendSingleNotification({
            title: payload.title,
            body: payload.body,
            receiverId: payload.receiverId,
            senderId: payload.senderId,
            type: payload.type,
        });
    }
    catch (error) {
        console.error("notifyUser error:", error);
    }
};
exports.notifyUser = notifyUser;
const notifyUsers = async (payload) => {
    if (!Array.isArray(payload.receiverIds) || payload.receiverIds.length === 0) {
        return;
    }
    try {
        await Notification_service_1.notificationService.sendMultipleNotifications({
            title: payload.title,
            body: payload.body,
            friendsIds: payload.receiverIds,
            senderId: payload.senderId,
            type: payload.type,
        });
    }
    catch (error) {
        console.error("notifyUsers error:", error);
    }
};
exports.notifyUsers = notifyUsers;
