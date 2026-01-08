"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.postService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const client_1 = require("@prisma/client");
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const ApiErrors_1 = __importDefault(require("../../../errors/ApiErrors"));
const notificationDispatcher_1 = require("../../../shared/notificationDispatcher");
const db = prisma_1.default;
const createPost = async (data, requester) => {
    const result = await db.post.create({
        data: {
            text: data.text ?? "",
            position: data.position ?? "",
            category: data.category ?? "NORMAL",
            photos: (data.photos ?? []),
            videos: (data.videos ?? []),
            userId: requester.id,
        },
    });
    const followers = await db.follower.findMany({
        where: {
            followingId: requester.id,
            status: client_1.RequestStatus.ACCEPTED,
            follower: {
                fcmToken: { not: null },
            },
        },
        select: {
            follower: {
                select: {
                    id: true,
                },
            },
        },
    });
    const receiverIds = followers
        .map((f) => f.follower?.id)
        .filter((id) => Boolean(id) && id !== requester.id);
    if (receiverIds.length > 0) {
        const creator = await db.user.findUnique({
            where: { id: requester.id },
            select: { fullName: true },
        });
        await (0, notificationDispatcher_1.notifyUsers)({
            title: "New post available",
            body: creator?.fullName
                ? `${creator.fullName} just shared a new post.`
                : "Someone you follow just shared a new post.",
            receiverIds,
            senderId: requester.id,
            type: client_1.NotificationType.POST,
        });
    }
    // console.log("receiverIds ==>> ",receiverIds);
    // console.log("requesterIds ==>> ",requester.id);
    return result;
};
const getAllPosts = async () => {
    const result = await db.post.findMany({
        where: { isDeleted: false, isBlocked: false },
        orderBy: { createdAt: 'desc' },
        include: {
            user: true,
            likes: true,
        },
    });
    return result;
};
const getJobPosts = async () => {
    const result = await db.post.findMany({
        where: { isDeleted: false, isBlocked: false, category: 'HIRE' },
        orderBy: { createdAt: 'desc' },
        include: {
            user: true,
            likes: true,
        },
    });
    return result;
};
const getPostsByUserId = async (userId) => {
    const result = await db.post.findMany({
        where: { userId, isDeleted: false },
        orderBy: { createdAt: 'desc' },
        include: {
            user: true,
            likes: true,
        },
    });
    return result;
};
const getPostById = async (id) => {
    const existing = await db.post.findUnique({
        where: { id },
    });
    if (!existing || existing.isDeleted) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Post not found');
    }
    const updated = await db.post.update({
        where: { id },
        data: { viewCount: { increment: 1 } },
        include: {
            user: true,
            likes: true,
        },
    });
    return updated;
};
const updatePost = async (id, data, requester) => {
    const existing = await db.post.findUnique({ where: { id } });
    if (!existing || existing.isDeleted) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Post not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isOwner = existing.userId === requester.id;
    if (!isAdmin && !isOwner) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only owner or admin can update');
    }
    const result = await db.post.update({
        where: { id },
        data: {
            ...(data.text !== undefined ? { text: data.text } : {}),
            ...(data.position !== undefined ? { position: data.position } : {}),
            ...(data.category !== undefined ? { category: data.category } : {}),
            ...(data.photos !== undefined ? { photos: data.photos } : {}),
            ...(data.videos !== undefined ? { videos: data.videos } : {}),
            ...(data.isBlocked !== undefined ? { isBlocked: data.isBlocked } : {}),
        },
    });
    return result;
};
const deletePost = async (id, requester) => {
    const existing = await db.post.findUnique({ where: { id } });
    if (!existing || existing.isDeleted) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Post not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isOwner = existing.userId === requester.id;
    if (!isAdmin && !isOwner) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only owner or admin can delete');
    }
    const result = await db.post.update({
        where: { id },
        data: { isDeleted: true },
    });
    return result;
};
exports.postService = {
    createPost,
    getAllPosts,
    getJobPosts,
    getPostsByUserId,
    getPostById,
    updatePost,
    deletePost,
};
