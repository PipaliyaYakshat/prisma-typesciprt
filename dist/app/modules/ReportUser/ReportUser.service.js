"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.reportUserService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const client_1 = require("@prisma/client");
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const ApiErrors_1 = __importDefault(require("../../../errors/ApiErrors"));
const notificationDispatcher_1 = require("../../../shared/notificationDispatcher");
const db = prisma_1.default;
// const createReportUser = async (data: CreateReportUserData, requester: RequesterContext) => {
//   // Check if reported user exists
//   const reportedUser = await db.user.findUnique({
//     where: { id: data.reportedId },
//   });
//   if (!reportedUser || reportedUser.isDeleted) {
//     throw new ApiError(httpStatus.NOT_FOUND, 'Reported user not found');
//   }
//   // Prevent self-reporting
//   if (data.reportedId === requester.id) {
//     throw new ApiError(httpStatus.BAD_REQUEST, 'Cannot report yourself');
//   }
//   const result = await db.reportUser.create({
//     data: {
//       reportedId: data.reportedId,
//       reason: data.reason,
//       reporterId: requester.id,
//     },
//     include: {
//       reporter: {
//         select: {
//           id: true,
//           fullName: true,
//           email: true,
//           profileImage: true,
//         },
//       },
//       reported: {
//         select: {
//           id: true,
//           fullName: true,
//           email: true,
//           profileImage: true,
//         },
//       },
//     },
//   });
//   const admins = await db.user.findMany({
//     where: {
//       role: { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN] },
//       fcmToken: { not: null },
//     },
//     select: { id: true },
//   });
//   await notifyUsers({
//     title: 'User reported',
//     body: `${(result.reporter as any)?.fullName ?? 'A user'} reported ${(result.reported as any)?.fullName ?? 'a user'}.`,
//     receiverIds: admins
//       .map((admin: any) => admin.id)
//       .filter((id: string) => id !== requester.id),
//     senderId: requester.id,
//     type: NotificationType.REPORT_USER,
//   });
//   return result;
// };
const createReportUser = async (data, requester) => {
    const reportedUser = await db.user.findUnique({
        where: { id: data.reportedId },
        select: {
            id: true,
            fullName: true,
            isDeleted: true,
        },
    });
    if (!reportedUser || reportedUser.isDeleted) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "Reported user not found");
    }
    if (data.reportedId === requester.id) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, "Cannot report yourself");
    }
    const result = await db.reportUser.create({
        data: {
            reportedId: data.reportedId,
            reason: data.reason,
            reporterId: requester.id,
        },
        include: {
            reporter: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                },
            },
            reported: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                },
            },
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
        const reporterName = result.reporter?.fullName ?? "A user";
        const reportedName = result.reported?.fullName ?? "a user";
        await (0, notificationDispatcher_1.notifyUsers)({
            title: "User reported",
            body: `${reporterName} reported ${reportedName}.`,
            receiverIds,
            senderId: requester.id,
            type: client_1.NotificationType.REPORT_USER,
        });
    }
    console.log("receiverIds ==>> ", receiverIds);
    console.log("senderId ==>> ", requester.id);
    return result;
};
const getAllReportUsers = async (filter) => {
    const where = {};
    if (filter?.reportedId) {
        where.reportedId = filter.reportedId;
    }
    if (filter?.reporterId) {
        where.reporterId = filter.reporterId;
    }
    const result = await db.reportUser.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include: {
            reporter: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                },
            },
            reported: {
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
const getReportUserById = async (id) => {
    const result = await db.reportUser.findUnique({
        where: { id },
        include: {
            reporter: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                },
            },
            reported: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                },
            },
        },
    });
    if (!result) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Report not found');
    }
    return result;
};
const updateReportUser = async (id, data, requester) => {
    const existing = await db.reportUser.findUnique({ where: { id } });
    if (!existing) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Report not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isOwner = existing.reporterId === requester.id;
    if (!isAdmin && !isOwner) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only owner or admin can update');
    }
    const result = await db.reportUser.update({
        where: { id },
        data: {
            ...(data.reason !== undefined ? { reason: data.reason } : {}),
        },
        include: {
            reporter: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                },
            },
            reported: {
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
const deleteReportUser = async (id, requester) => {
    const existing = await db.reportUser.findUnique({ where: { id } });
    if (!existing) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Report not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isOwner = existing.reporterId === requester.id;
    if (!isAdmin && !isOwner) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only owner or admin can delete');
    }
    const result = await db.reportUser.delete({
        where: { id },
    });
    return result;
};
exports.reportUserService = {
    createReportUser,
    getAllReportUsers,
    getReportUserById,
    updateReportUser,
    deleteReportUser,
};
