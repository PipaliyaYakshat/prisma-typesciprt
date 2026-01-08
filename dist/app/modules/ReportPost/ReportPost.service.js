"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.reportPostService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const client_1 = require("@prisma/client");
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const ApiErrors_1 = __importDefault(require("../../../errors/ApiErrors"));
const notificationDispatcher_1 = require("../../../shared/notificationDispatcher");
const db = prisma_1.default;
const createReportPost = async (data, requester) => {
    const post = await db.post.findUnique({
        where: { id: data.postId },
        select: {
            id: true,
            userId: true,
            isDeleted: true,
        },
    });
    if (!post || post.isDeleted) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "Post not found");
    }
    const result = await db.reportPost.create({
        data: {
            postId: data.postId,
            reason: data.reason,
            userId: requester.id,
        },
        include: {
            user: true,
            post: true,
        },
    });
    const admins = await db.user.findMany({
        where: {
            role: { in: [client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN] },
            fcmToken: { not: null },
        },
        select: { id: true },
    });
    const receiverIds = admins
        .map((a) => a.id)
        .filter((id) => id !== requester.id);
    if (receiverIds.length > 0) {
        const reporterName = result.user?.fullName ?? "A user";
        await (0, notificationDispatcher_1.notifyUsers)({
            title: "Post reported",
            body: `${reporterName} reported a post.`,
            receiverIds,
            senderId: requester.id,
            type: client_1.NotificationType.REPORT_POST,
        });
    }
    // console.log("receiverIds ==>> ",receiverIds);
    // console.log("senderId ==>> ",requester.id);
    return result;
};
const getReportPostById = async (id) => {
    const result = await db.reportPost.findUnique({
        where: { id },
        include: {
            user: true,
            post: true,
        },
    });
    if (!result) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Report not found');
    }
    return result;
};
const getAllReportsByPostId = async (postId) => {
    const post = await db.post.findUnique({
        where: { id: postId },
    });
    if (!post) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Post not found');
    }
    const result = await db.reportPost.findMany({
        where: { postId },
        orderBy: { createdAt: 'desc' },
        include: {
            user: true,
            post: true,
        },
    });
    return result;
};
const updateReportPost = async (id, data, requester) => {
    const existing = await db.reportPost.findUnique({ where: { id } });
    if (!existing) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Report not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isOwner = existing.userId === requester.id;
    if (!isAdmin && !isOwner) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only owner or admin can update');
    }
    const result = await db.reportPost.update({
        where: { id },
        data: {
            ...(data.reason !== undefined ? { reason: data.reason } : {}),
        },
        include: {
            user: true,
            post: true,
        },
    });
    return result;
};
const deleteReportPost = async (id, requester) => {
    const existing = await db.reportPost.findUnique({ where: { id } });
    if (!existing) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Report not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isOwner = existing.userId === requester.id;
    if (!isAdmin && !isOwner) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only owner or admin can delete');
    }
    const result = await db.reportPost.delete({
        where: { id },
    });
    return result;
};
exports.reportPostService = {
    createReportPost,
    getReportPostById,
    getAllReportsByPostId,
    updateReportPost,
    deleteReportPost,
};
