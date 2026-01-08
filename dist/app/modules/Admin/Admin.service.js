"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const ApiErrors_1 = __importDefault(require("../../../errors/ApiErrors"));
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const client_1 = require("@prisma/client");
const adminSelectFields = {
    id: true,
    fullName: true,
    email: true,
    role: true,
    status: true,
    profileImage: true,
    coverImage: true,
    address: true,
    phoneNumber: true,
    bio: true,
    isBlocked: true,
    isDeleted: true,
    createdAt: true,
    updatedAt: true,
};
const adminRoleFilter = [client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN];
const isAdminRole = (role) => role === client_1.UserRole.ADMIN || role === client_1.UserRole.SUPER_ADMIN;
const softDeleteUserById = async (userId) => {
    const user = await prisma_1.default.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            status: true,
            isDeleted: true,
            updatedAt: true,
        },
    });
    if (!user) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "User not found");
    }
    if (user.isDeleted) {
        return user;
    }
    const updatedUser = await prisma_1.default.user.update({
        where: { id: userId },
        data: { isDeleted: true },
        select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            status: true,
            isDeleted: true,
            updatedAt: true,
        },
    });
    return updatedUser;
};
const findAdminById = async (adminId) => {
    const admin = await prisma_1.default.user.findFirst({
        where: {
            id: adminId,
            role: { in: adminRoleFilter },
            isDeleted: false,
        },
        select: adminSelectFields,
    });
    if (!admin) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "Admin not found");
    }
    return admin;
};
const updateAdminById = async (adminId, payload) => {
    const existingAdmin = await prisma_1.default.user.findFirst({
        where: {
            id: adminId,
            role: { in: adminRoleFilter },
            isDeleted: false,
        },
    });
    if (!existingAdmin) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "Admin not found");
    }
    const data = {};
    if (payload.fullName !== undefined) {
        data.fullName = payload.fullName;
    }
    if (payload.profileImage !== undefined) {
        data.profileImage = payload.profileImage;
    }
    if (payload.coverImage !== undefined) {
        data.coverImage = payload.coverImage;
    }
    if (payload.phoneNumber !== undefined) {
        data.phoneNumber = payload.phoneNumber;
    }
    if (payload.address !== undefined) {
        data.address = payload.address;
    }
    if (payload.bio !== undefined) {
        data.bio = payload.bio;
    }
    if (payload.email !== undefined) {
        if (payload.email !== existingAdmin.email) {
            const duplicatedEmail = await prisma_1.default.user.findFirst({
                where: {
                    email: payload.email,
                    id: { not: adminId },
                },
                select: { id: true },
            });
            if (duplicatedEmail) {
                throw new ApiErrors_1.default(http_status_1.default.CONFLICT, "Email is already associated with another account");
            }
        }
        data.email = payload.email;
    }
    if (payload.role !== undefined) {
        if (!isAdminRole(payload.role)) {
            throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, "Admin role must be ADMIN or SUPER_ADMIN");
        }
        data.role = payload.role;
    }
    if (payload.status !== undefined) {
        data.status = payload.status;
    }
    if (payload.isBlocked !== undefined) {
        data.isBlocked = payload.isBlocked;
        if (payload.isBlocked && payload.status === undefined) {
            data.status = client_1.UserStatus.BLOCKED;
        }
        if (!payload.isBlocked && payload.status === undefined) {
            data.status =
                existingAdmin.status === client_1.UserStatus.BLOCKED
                    ? client_1.UserStatus.ACTIVE
                    : existingAdmin.status;
        }
    }
    if (Object.keys(data).length === 0) {
        return await prisma_1.default.user.findUniqueOrThrow({
            where: { id: adminId },
            select: adminSelectFields,
        });
    }
    const updatedAdmin = await prisma_1.default.user.update({
        where: { id: adminId },
        data,
        select: adminSelectFields,
    });
    return updatedAdmin;
};
const blockUserById = async (userId) => {
    const user = await prisma_1.default.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            status: true,
            isBlocked: true,
            isDeleted: true,
            updatedAt: true,
        },
    });
    if (!user) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "User not found");
    }
    if (user.isDeleted) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, "User has been deleted");
    }
    if (user.isBlocked && user.status === client_1.UserStatus.BLOCKED) {
        return user;
    }
    const updatedUser = await prisma_1.default.user.update({
        where: { id: userId },
        data: {
            isBlocked: true,
            status: client_1.UserStatus.BLOCKED,
        },
        select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            status: true,
            isBlocked: true,
            isDeleted: true,
            updatedAt: true,
        },
    });
    return updatedUser;
};
const deleteAdminById = async (adminId) => {
    const admin = await prisma_1.default.user.findFirst({
        where: {
            id: adminId,
            role: { in: adminRoleFilter },
        },
        select: adminSelectFields,
    });
    if (!admin) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "Admin not found");
    }
    if (admin.isDeleted) {
        return admin;
    }
    const deletedAdmin = await prisma_1.default.user.update({
        where: { id: adminId },
        data: {
            isDeleted: true,
            status: client_1.UserStatus.INACTIVE,
            isBlocked: true,
        },
        select: adminSelectFields,
    });
    return deletedAdmin;
};
const getPostAnalysis = async (query = {}) => {
    const now = new Date();
    const parsedYear = Number(query.year ?? now.getUTCFullYear());
    const parsedMonth = Number(query.month ?? now.getUTCMonth() + 1);
    if (!Number.isInteger(parsedYear) || parsedYear < 1970 || parsedYear > 9999) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, "Invalid year provided");
    }
    if (!Number.isInteger(parsedMonth) || parsedMonth < 1 || parsedMonth > 12) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, "Invalid month provided");
    }
    const startDate = new Date(Date.UTC(parsedYear, parsedMonth - 1, 1));
    const endDate = new Date(Date.UTC(parsedYear, parsedMonth, 1));
    const [monthlyPosts, overviewCounts] = await Promise.all([
        prisma_1.default.post.findMany({
            where: {
                createdAt: {
                    gte: startDate,
                    lt: endDate,
                },
            },
            select: {
                createdAt: true,
            },
        }),
        Promise.all([
            prisma_1.default.post.count(),
            prisma_1.default.post.count({
                where: {
                    isDeleted: false,
                    isBlocked: false,
                },
            }),
            prisma_1.default.post.count({
                where: {
                    isBlocked: true,
                },
            }),
            prisma_1.default.post.count({
                where: {
                    isDeleted: true,
                },
            }),
            prisma_1.default.post.count({
                where: {
                    category: client_1.PostCategory.NORMAL,
                },
            }),
            prisma_1.default.post.count({
                where: {
                    category: client_1.PostCategory.HIRE,
                },
            }),
        ]),
    ]);
    const [totalPosts, activePosts, blockedPosts, deletedPosts, normalPosts, hirePosts,] = overviewCounts;
    const groupedByDate = {};
    for (const post of monthlyPosts) {
        const dateKey = post.createdAt.toISOString().split("T")[0];
        groupedByDate[dateKey] = (groupedByDate[dateKey] || 0) + 1;
    }
    const daysInMonth = new Date(Date.UTC(parsedYear, parsedMonth, 0)).getUTCDate();
    const result = [];
    for (let day = 1; day <= daysInMonth; day++) {
        const dayStr = String(day).padStart(2, "0");
        const monthStr = String(parsedMonth).padStart(2, "0");
        const dateKey = `${parsedYear}-${monthStr}-${dayStr}`;
        result.push({
            date: dateKey,
            count: groupedByDate[dateKey] || 0,
        });
    }
    return {
        overview: {
            totalPosts,
            activePosts,
            blockedPosts,
            deletedPosts,
            normalPosts,
            hirePosts,
        },
        totalPostsByMonth: monthlyPosts.length,
        result,
        filters: {
            year: parsedYear,
            month: parsedMonth,
        },
    };
};
const getUserSummary = async () => {
    const [totalUsers, activeUsers, blockedUsers, deletedUsers, usersByRole] = await Promise.all([
        prisma_1.default.user.count(),
        prisma_1.default.user.count({
            where: { isDeleted: false, isBlocked: false, status: "ACTIVE" },
        }),
        prisma_1.default.user.count({ where: { isBlocked: true } }),
        prisma_1.default.user.count({ where: { isDeleted: true } }),
        prisma_1.default.user.groupBy({
            by: ["role"],
            _count: { role: true },
        }),
    ]);
    const usersByRoleMap = usersByRole.map((item) => ({
        role: item.role,
        count: item._count.role,
    }));
    return {
        success: true,
        message: "User summary retrieved successfully",
        data: {
            overview: {
                totalUsers,
                activeUsers,
                blockedUsers,
                deletedUsers,
            },
            usersByRole: usersByRoleMap,
        },
    };
};
exports.adminService = {
    softDeleteUserById,
    blockUserById,
    getPostAnalysis,
    getUserSummary,
    findAdminById,
    updateAdminById,
    deleteAdminById,
};
