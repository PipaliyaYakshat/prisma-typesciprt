"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.commentService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const client_1 = require("@prisma/client");
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const ApiErrors_1 = __importDefault(require("../../../errors/ApiErrors"));
const notificationDispatcher_1 = require("../../../shared/notificationDispatcher");
const db = prisma_1.default;
const createComment = async (data, requester) => {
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
    const result = await db.comment.create({
        data: {
            text: data.text,
            postId: data.postId,
            userId: requester.id,
        },
        include: {
            user: true,
            post: true,
        },
    });
    const postOwnerId = post.userId;
    if (postOwnerId && postOwnerId !== requester.id) {
        const commenterName = result.user?.fullName ?? null;
        await (0, notificationDispatcher_1.notifyUser)({
            title: "New comment on your post",
            body: commenterName
                ? `${commenterName} commented on your post.`
                : "Someone commented on your post.",
            receiverId: postOwnerId,
            senderId: requester.id,
            type: client_1.NotificationType.COMMENT,
        });
    }
    //   console.log("receiverIds ==>> ",postOwnerId);
    // console.log("requesterIds ==>> ",requester.id);
    return result;
};
const getCommentById = async (id) => {
    const result = await db.comment.findUnique({
        where: { id },
        include: {
            user: true,
            post: true,
        },
    });
    if (!result) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Comment not found');
    }
    return result;
};
const getCommentsByPostId = async (postId) => {
    const post = await db.post.findUnique({
        where: { id: postId },
    });
    if (!post) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Post not found');
    }
    const result = await db.comment.findMany({
        where: { postId },
        orderBy: { createdAt: 'desc' },
        include: {
            user: true,
            post: true,
        },
    });
    return result;
};
const updateComment = async (id, data, requester) => {
    const existing = await db.comment.findUnique({ where: { id } });
    if (!existing) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Comment not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isOwner = existing.userId === requester.id;
    if (!isAdmin && !isOwner) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only owner or admin can update');
    }
    const result = await db.comment.update({
        where: { id },
        data: {
            ...(data.text !== undefined ? { text: data.text } : {}),
        },
        include: {
            user: true,
            post: true,
        },
    });
    return result;
};
const deleteComment = async (id, requester) => {
    const existing = await db.comment.findUnique({ where: { id } });
    if (!existing) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Comment not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isOwner = existing.userId === requester.id;
    if (!isAdmin && !isOwner) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only owner or admin can delete');
    }
    const result = await db.comment.delete({
        where: { id },
    });
    return result;
};
exports.commentService = {
    createComment,
    getCommentById,
    getCommentsByPostId,
    updateComment,
    deleteComment,
};
