"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.followService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const ApiErrors_1 = __importDefault(require("../../../errors/ApiErrors"));
const client_1 = require("@prisma/client");
const notificationDispatcher_1 = require("../../../shared/notificationDispatcher");
const db = prisma_1.default;
const sendFollowRequest = async (data, requester) => {
    if (data.followingId === requester.id) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, 'Cannot follow yourself');
    }
    const targetUser = await db.user.findUnique({
        where: { id: data.followingId },
    });
    if (!targetUser || targetUser.isDeleted) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'User not found');
    }
    const existingRequest = await db.follower.findUnique({
        where: {
            followerId_followingId: {
                followerId: requester.id,
                followingId: data.followingId,
            },
        },
    });
    if (existingRequest) {
        if (existingRequest.status === client_1.RequestStatus.PENDING) {
            throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, 'Follow request already pending');
        }
        if (existingRequest.status === client_1.RequestStatus.ACCEPTED) {
            throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, 'Already following this user');
        }
        const result = await db.follower.update({
            where: { id: existingRequest.id },
            data: { status: client_1.RequestStatus.PENDING },
            include: {
                follower: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                        profileImage: true,
                    },
                },
                following: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                        profileImage: true,
                    },
                },
            },
        });
        return result;
    }
    const result = await db.follower.create({
        data: {
            followerId: requester.id,
            followingId: data.followingId,
            status: client_1.RequestStatus.PENDING,
        },
        include: {
            follower: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                },
            },
            following: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                },
            },
        },
    });
    const followerName = result.follower?.fullName;
    await (0, notificationDispatcher_1.notifyUser)({
        title: 'New follow request',
        body: followerName ? `${followerName} wants to follow you.` : 'You have a new follow request.',
        receiverId: data.followingId,
        senderId: requester.id,
        type: client_1.NotificationType.FOLLOW,
    });
    return result;
};
const acceptFollowRequest = async (id, requester) => {
    const followRequest = await db.follower.findUnique({
        where: { id },
    });
    if (!followRequest) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Follow request not found');
    }
    if (followRequest.followingId !== requester.id) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'You can only accept requests sent to you');
    }
    if (followRequest.status === client_1.RequestStatus.ACCEPTED) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, 'Request already accepted');
    }
    const result = await db.follower.update({
        where: { id },
        data: { status: client_1.RequestStatus.ACCEPTED },
        include: {
            follower: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                },
            },
            following: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                },
            },
        },
    });
    const followingName = result.following?.fullName;
    await (0, notificationDispatcher_1.notifyUser)({
        title: 'Follow request accepted',
        body: followingName
            ? `${followingName} accepted your follow request.`
            : 'Your follow request was accepted.',
        receiverId: result.follower.id,
        senderId: requester.id,
        type: client_1.NotificationType.FOLLOW,
    });
    return result;
};
const rejectFollowRequest = async (id, requester) => {
    const followRequest = await db.follower.findUnique({
        where: { id },
    });
    if (!followRequest) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Follow request not found');
    }
    if (followRequest.followingId !== requester.id) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'You can only reject requests sent to you');
    }
    if (followRequest.status === client_1.RequestStatus.DECLINED) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, 'Request already declined');
    }
    const result = await db.follower.update({
        where: { id },
        data: { status: client_1.RequestStatus.DECLINED },
        include: {
            follower: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                },
            },
            following: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                },
            },
        },
    });
    return result;
};
const getAllPendingRequests = async (requester) => {
    const result = await db.follower.findMany({
        where: {
            followingId: requester.id,
            status: client_1.RequestStatus.PENDING,
        },
        orderBy: { createdAt: 'desc' },
        include: {
            follower: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                    bio: true,
                },
            },
        },
    });
    return result;
};
const getFollowersListByUserId = async (userId) => {
    const user = await db.user.findUnique({
        where: { id: userId },
    });
    if (!user || user.isDeleted) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'User not found');
    }
    const followers = await db.follower.findMany({
        where: {
            followingId: userId,
            status: client_1.RequestStatus.ACCEPTED,
        },
        include: {
            follower: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                    bio: true,
                },
            },
        },
        orderBy: { createdAt: 'desc' },
    });
    return followers.map((f) => f.follower);
};
const getFollowingListByUserId = async (userId) => {
    const user = await db.user.findUnique({
        where: { id: userId },
    });
    if (!user || user.isDeleted) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'User not found');
    }
    const following = await db.follower.findMany({
        where: {
            followerId: userId,
            status: client_1.RequestStatus.ACCEPTED,
        },
        include: {
            following: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                    bio: true,
                },
            },
        },
        orderBy: { createdAt: 'desc' },
    });
    return following.map((f) => f.following);
};
const getAllPendingRequestsCount = async (requester) => {
    const count = await db.follower.count({
        where: {
            followingId: requester.id,
            status: client_1.RequestStatus.PENDING,
        },
    });
    return { count };
};
const getAllFollowersCount = async (userId) => {
    const user = await db.user.findUnique({
        where: { id: userId },
    });
    if (!user || user.isDeleted) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'User not found');
    }
    const count = await db.follower.count({
        where: {
            followingId: userId,
            status: client_1.RequestStatus.ACCEPTED,
        },
    });
    return { count };
};
const getFollowersList = async (requester) => {
    const result = await db.follower.findMany({
        where: {
            followingId: requester.id,
            status: client_1.RequestStatus.ACCEPTED,
        },
        orderBy: { createdAt: 'desc' },
        include: {
            follower: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                    bio: true,
                    professionSelectRole: true,
                    studentSelectLevel: true,
                },
            },
        },
    });
    return result.map((f) => f.follower);
};
const getFollowingList = async (requester) => {
    const result = await db.follower.findMany({
        where: {
            followerId: requester.id,
            status: client_1.RequestStatus.ACCEPTED,
        },
        orderBy: { createdAt: 'desc' },
        include: {
            following: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                    bio: true,
                    professionSelectRole: true,
                    studentSelectLevel: true,
                },
            },
        },
    });
    return result.map((f) => f.following);
};
const deleteFollowRequest = async (id, requester) => {
    const followRequest = await db.follower.findUnique({ where: { id } });
    if (!followRequest) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Follow request not found');
    }
    if (followRequest.status !== client_1.RequestStatus.PENDING) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, 'Only pending requests can be deleted');
    }
    if (followRequest.followerId !== requester.id && followRequest.followingId !== requester.id) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Not authorized to delete this request');
    }
    const deleted = await db.follower.delete({ where: { id } });
    return deleted;
};
exports.followService = {
    sendFollowRequest,
    acceptFollowRequest,
    rejectFollowRequest,
    getAllPendingRequests,
    getFollowersListByUserId,
    getFollowingListByUserId,
    getAllPendingRequestsCount,
    getAllFollowersCount,
    getFollowersList,
    getFollowingList,
    deleteFollowRequest,
};
