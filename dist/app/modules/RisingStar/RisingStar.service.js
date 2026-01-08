"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.risingStarService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const client_1 = require("@prisma/client");
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const ApiErrors_1 = __importDefault(require("../../../errors/ApiErrors"));
const notificationDispatcher_1 = require("../../../shared/notificationDispatcher");
const db = prisma_1.default;
const createRisingStar = async (data, requester) => {
    const student = await db.user.findUnique({
        where: { id: data.studentId },
        select: { id: true, role: true, fullName: true, isDeleted: true }
    });
    if (!student || student.isDeleted) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "Student not found");
    }
    if (student.role !== "STUDENT") {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, "Student ID must belong to a STUDENT");
    }
    const school = await db.user.findUnique({
        where: { id: data.schoolId },
        select: { id: true, role: true, fullName: true, isDeleted: true }
    });
    if (!school || school.isDeleted) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "School not found");
    }
    if (school.role !== "SCHOOL") {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, "School ID must belong to a SCHOOL");
    }
    const existing = await db.risingStar.findFirst({
        where: {
            studentId: data.studentId,
            schoolId: data.schoolId,
        },
    });
    if (existing) {
        throw new ApiErrors_1.default(http_status_1.default.CONFLICT, "Rising star already exists for this student-school pair");
    }
    const result = await db.risingStar.create({
        data: {
            studentId: data.studentId,
            schoolId: data.schoolId,
        },
        include: {
            student: true,
            school: true,
        },
    });
    const followers = await db.follower.findMany({
        where: {
            followingId: data.studentId,
            follower: {
                fcmToken: { not: null },
            },
        },
        select: {
            follower: { select: { id: true } },
        },
    });
    const receiverIds = followers
        .map((f) => f.follower.id)
        .filter((id) => id !== school.id);
    if (receiverIds.length > 0) {
        await (0, notificationDispatcher_1.notifyUsers)({
            title: "Rising Star Alert 🌟",
            body: `${student.fullName} has been recognized as a Rising Star by ${school.fullName}.`,
            receiverIds,
            senderId: school.id,
            type: client_1.NotificationType.RISING_STAR,
        });
    }
    return result;
};
const getAllRisingStars = async (filter) => {
    const where = {};
    if (filter?.studentId) {
        where.studentId = filter.studentId;
    }
    if (filter?.schoolId) {
        where.schoolId = filter.schoolId;
    }
    const result = await db.risingStar.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include: {
            student: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                    studentSelectLevel: true,
                },
            },
            school: {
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
const getRisingStarById = async (id) => {
    const result = await db.risingStar.findUnique({
        where: { id },
        include: {
            student: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                    studentSelectLevel: true,
                },
            },
            school: {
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
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Rising star not found');
    }
    return result;
};
const updateRisingStar = async (id, data, requester) => {
    const existing = await db.risingStar.findUnique({ where: { id } });
    if (!existing) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Rising star not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isSchoolOwner = existing.schoolId === requester.id;
    if (!isAdmin && !isSchoolOwner) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only school owner or admin can update');
    }
    if (data.studentId) {
        const student = await db.user.findUnique({
            where: { id: data.studentId },
        });
        if (!student || student.isDeleted || student.role !== 'STUDENT') {
            throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, 'Invalid student ID');
        }
    }
    if (data.schoolId) {
        const school = await db.user.findUnique({
            where: { id: data.schoolId },
        });
        if (!school || school.isDeleted || school.role !== 'SCHOOL') {
            throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, 'Invalid school ID');
        }
    }
    const result = await db.risingStar.update({
        where: { id },
        data: {
            ...(data.studentId !== undefined ? { studentId: data.studentId } : {}),
            ...(data.schoolId !== undefined ? { schoolId: data.schoolId } : {}),
        },
        include: {
            student: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                    studentSelectLevel: true,
                },
            },
            school: {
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
const deleteRisingStar = async (id, requester) => {
    const existing = await db.risingStar.findUnique({ where: { id } });
    if (!existing) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Rising star not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isSchoolOwner = existing.schoolId === requester.id;
    if (!isAdmin && !isSchoolOwner) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only school owner or admin can delete');
    }
    const result = await db.risingStar.delete({
        where: { id },
    });
    return result;
};
exports.risingStarService = {
    createRisingStar,
    getAllRisingStars,
    getRisingStarById,
    updateRisingStar,
    deleteRisingStar,
};
