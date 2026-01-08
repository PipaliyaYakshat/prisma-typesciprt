"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationService = void 0;
const client_1 = require("@prisma/client");
const http_status_1 = __importDefault(require("http-status"));
const ApiErrors_1 = __importDefault(require("../../../errors/ApiErrors"));
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const firebaseAdmin_1 = __importDefault(require("./firebaseAdmin"));
const db = prisma_1.default;
const sendSingleNotification = async (payload) => {
    const { title, body, receiverId, senderId, type } = payload;
    const notificationType = type ?? client_1.NotificationType.NORMAL;
    if (!title?.trim() || !body?.trim()) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, 'Title and body are required');
    }
    const receiver = await db.user.findUnique({
        where: { id: receiverId },
        select: { id: true, fcmToken: true },
    });
    if (!receiver) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Receiver not found');
    }
    if (!receiver.fcmToken) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, 'Receiver does not have a valid FCM token');
    }
    const message = {
        notification: { title, body },
        token: receiver.fcmToken,
    };
    const response = await firebaseAdmin_1.default.messaging().send(message);
    const notification = await db.notification.create({
        data: {
            receiverId,
            senderId,
            title,
            body,
            type: notificationType,
        },
    });
    return {
        messageId: response,
        notification,
    };
};
const sendMultipleNotifications = async (payload) => {
    const { title, body, friendsIds, senderId, type } = payload;
    const notificationType = type ?? client_1.NotificationType.NORMAL;
    if (!title?.trim() || !body?.trim()) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, 'Title and body are required');
    }
    if (!Array.isArray(friendsIds) || friendsIds.length === 0) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, 'At least one receiver is required');
    }
    const users = await db.user.findMany({
        where: {
            id: { in: friendsIds },
            fcmToken: { not: null },
        },
        select: { id: true, fcmToken: true },
    });
    if (users.length === 0) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'No users found with valid FCM tokens');
    }
    const tokens = users
        .map((u) => u.fcmToken)
        .filter(Boolean);
    const multicast = {
        notification: { title, body },
        tokens,
    };
    const response = await firebaseAdmin_1.default.messaging().sendEachForMulticast(multicast);
    const successfulUsers = response.responses
        .map((res, i) => (res.success ? users[i] : null))
        .filter((u) => !!u);
    if (successfulUsers.length > 0) {
        await db.notification.createMany({
            data: successfulUsers.map(u => ({
                receiverId: u.id,
                senderId,
                title,
                body,
                type: notificationType,
            })),
        });
    }
    const failedTokens = response.responses
        .map((res, i) => (!res.success ? tokens[i] : null))
        .filter((t) => !!t);
    return {
        totalRequested: tokens.length,
        successCount: response.successCount,
        failureCount: response.failureCount,
        failedTokens,
    };
};
const getNotifications = async (userId) => {
    await db.notification.updateMany({
        where: { receiverId: userId, isRead: false },
        data: { isRead: true },
    });
    const list = await db.notification.findMany({
        where: { receiverId: userId },
        orderBy: { createdAt: 'desc' },
        include: {
            sender: {
                select: { id: true, fullName: true, profileImage: true, role: true },
            },
        },
    });
    return list;
};
const getNotificationById = async (id, userId) => {
    const item = await db.notification.findUnique({
        where: { id },
        include: {
            sender: {
                select: { id: true, fullName: true, profileImage: true, role: true },
            },
            receiver: { select: { id: true } },
        },
    });
    if (!item) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Notification not found');
    }
    if (item.receiverId !== userId) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden');
    }
    if (!item.isRead) {
        await db.notification.update({
            where: { id },
            data: { isRead: true },
        });
    }
    return item;
};
exports.notificationService = {
    sendSingleNotification,
    sendMultipleNotifications,
    getNotifications,
    getNotificationById,
};
