"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.likeService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const client_1 = require("@prisma/client");
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const ApiErrors_1 = __importDefault(require("../../../errors/ApiErrors"));
const notificationDispatcher_1 = require("../../../shared/notificationDispatcher");
const db = prisma_1.default;
const toggleLike = async (postId, requester) => {
    const post = await db.post.findUnique({
        where: { id: postId },
        select: { id: true, userId: true, isDeleted: true },
    });
    if (!post || post.isDeleted) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "Post not found");
    }
    const existing = await db.like.findUnique({
        where: { userId_postId: { userId: requester.id, postId } },
    });
    if (existing) {
        await db.$transaction([
            db.like.delete({
                where: { id: existing.id },
            }),
            db.post.update({
                where: { id: postId },
                data: { likeCount: { decrement: 1 } },
            }),
        ]);
        if (post.userId && post.userId !== requester.id) {
            await db.notification.deleteMany({
                where: {
                    receiverId: post.userId,
                    senderId: requester.id,
                    type: client_1.NotificationType.LIKE,
                },
            });
        }
        const updated = await db.post.findUnique({ where: { id: postId } });
        return {
            liked: false,
            likeCount: updated?.likeCount ?? 0,
        };
    }
    await db.$transaction([
        db.like.create({
            data: { userId: requester.id, postId },
        }),
        db.post.update({
            where: { id: postId },
            data: { likeCount: { increment: 1 } },
        }),
    ]);
    const updated = await db.post.findUnique({ where: { id: postId } });
    if (post.userId && post.userId !== requester.id) {
        const liker = await db.user.findUnique({
            where: { id: requester.id },
            select: { fullName: true },
        });
        await (0, notificationDispatcher_1.notifyUser)({
            title: "New like on your post",
            body: liker?.fullName
                ? `${liker.fullName} liked your post.`
                : "Someone liked your post.",
            receiverId: post.userId,
            senderId: requester.id,
            type: client_1.NotificationType.LIKE,
        });
    }
    return {
        liked: true,
        likeCount: updated?.likeCount ?? 0,
    };
};
const getAllMyLikeIds = async (requester) => {
    const likes = await db.like.findMany({
        where: { userId: requester.id },
        select: { postId: true },
    });
    return likes.map((l) => l.postId);
};
const getLikeByPostId = async (postId) => {
    const likes = await db.like.findMany({
        where: { postId },
        include: { user: true },
        orderBy: { createdAt: 'desc' },
    });
    return likes;
};
exports.likeService = {
    toggleLike,
    getAllMyLikeIds,
    getLikeByPostId,
};
