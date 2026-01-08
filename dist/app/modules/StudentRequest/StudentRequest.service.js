"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.studentRequestService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const client_1 = require("@prisma/client");
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const ApiErrors_1 = __importDefault(require("../../../errors/ApiErrors"));
const notificationDispatcher_1 = require("../../../shared/notificationDispatcher");
const createStudentRequest = async (data, requester) => {
    try {
        const school = await prisma_1.default.user.findUnique({
            where: { id: data.schoolId },
        });
        if (!school) {
            throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'School not found');
        }
        if (school.role !== 'SCHOOL') {
            throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, 'User is not a school');
        }
        const existingRequest = await prisma_1.default.studentRequest.findUnique({
            where: {
                studentId_schoolId: {
                    studentId: requester.id,
                    schoolId: data.schoolId,
                },
            },
        });
        if (existingRequest) {
            throw new ApiErrors_1.default(http_status_1.default.CONFLICT, 'Request already exists for this school');
        }
        const result = await prisma_1.default.studentRequest.create({
            data: {
                studentId: requester.id,
                schoolId: data.schoolId,
                level: data.level || '',
                progress: data.progress || 'ENROLLED',
            },
            include: {
                student: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                        profileImage: true,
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
    }
    catch (error) {
        if (error instanceof ApiErrors_1.default) {
            throw error;
        }
        if (error?.code === 'P2002') {
            throw new ApiErrors_1.default(http_status_1.default.CONFLICT, 'Request already exists for this school');
        }
        throw error;
    }
};
const getStudentRequestList = async (filters = {}) => {
    const where = {};
    if (filters.studentId) {
        where.studentId = filters.studentId;
    }
    if (filters.schoolId) {
        where.schoolId = filters.schoolId;
    }
    if (filters.status) {
        where.status = filters.status;
    }
    const result = await prisma_1.default.studentRequest.findMany({
        where,
        include: {
            student: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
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
        orderBy: { createdAt: 'desc' },
    });
    return result;
};
const getStudentRequestById = async (id) => {
    const result = await prisma_1.default.studentRequest.findUnique({
        where: { id },
        include: {
            student: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                    phoneNumber: true,
                    bio: true,
                },
            },
            school: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                    phoneNumber: true,
                    bio: true,
                },
            },
        },
    });
    if (!result) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Student request not found');
    }
    return result;
};
const updateStudentRequest = async (id, data, requester) => {
    try {
        const existingRequest = await prisma_1.default.studentRequest.findUnique({
            where: { id },
            include: {
                student: true,
                school: true,
            },
        });
        if (!existingRequest) {
            throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Student request not found');
        }
        const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
        const isStudent = existingRequest.studentId === requester.id;
        const isSchool = existingRequest.schoolId === requester.id;
        if (!isAdmin && !isStudent && !isSchool) {
            throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only student, school, or admin can update');
        }
        const result = await prisma_1.default.studentRequest.update({
            where: { id },
            data,
            include: {
                student: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                        profileImage: true,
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
    }
    catch (error) {
        if (error instanceof ApiErrors_1.default) {
            throw error;
        }
        throw error;
    }
};
const deleteStudentRequest = async (id, requester) => {
    const existingRequest = await prisma_1.default.studentRequest.findUnique({
        where: { id },
    });
    if (!existingRequest) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Student request not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isStudent = existingRequest.studentId === requester.id;
    const isSchool = existingRequest.schoolId === requester.id;
    if (!isAdmin && !isStudent && !isSchool) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only student, school, or admin can delete');
    }
    const deletedItem = await prisma_1.default.studentRequest.delete({
        where: { id },
    });
    return deletedItem;
};
const updateStudentRequestStatus = async (id, data, requester) => {
    try {
        const existingRequest = await prisma_1.default.studentRequest.findUnique({
            where: { id },
            include: {
                student: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                        address: true,
                        bio: true,
                    },
                },
                school: {
                    include: {
                        organization: true,
                    },
                },
            },
        });
        if (!existingRequest) {
            throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Student request not found');
        }
        const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
        const isSchool = existingRequest.schoolId === requester.id;
        if (!isAdmin && !isSchool) {
            throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only school or admin can update status');
        }
        const result = await prisma_1.default.studentRequest.update({
            where: { id },
            data: {
                status: data.status,
            },
            include: {
                student: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                        profileImage: true,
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
        // Notify followers when student becomes LICENSED
        if (data.status === client_1.StudentRequestStatus.APPROVED && result.progress === "LICENSED") {
            const student = result.student;
            const school = result.school;
            // Find followers of the student
            const followers = await prisma_1.default.follower.findMany({
                where: {
                    followingId: student.id,
                    // status: RequestStatus.ACCEPTED,
                    follower: {
                        fcmToken: { not: null },
                    },
                },
                select: {
                    follower: { select: { id: true } },
                },
            });
            const receiverIds = followers
                .map(f => f.follower.id)
                .filter(id => id !== requester.id);
            if (receiverIds.length > 0) {
                await (0, notificationDispatcher_1.notifyUsers)({
                    title: "Licensed Student 🎓",
                    body: `${student.fullName} has officially been licensed by ${school.fullName}.`,
                    receiverIds,
                    senderId: requester.id,
                    type: client_1.NotificationType.LICENSED,
                });
            }
        }
        // if (data.status === 'APPROVED') {
        //   let organization = existingRequest.school.organization;
        //   if (!organization) {
        //     organization = await prisma.organization.create({
        //       data: {
        //         userId: existingRequest.schoolId,
        //         description: existingRequest.school.bio || '',
        //         location: existingRequest.school.address || '',
        //         website: '',
        //         phoneNumber: existingRequest.school.phoneNumber || '',
        //       },
        //     });
        //   }
        //   const existingPerson = await prisma.person.findUnique({
        //     where: { userId: existingRequest.studentId },
        //   });
        //   if (existingPerson) {
        //     await prisma.person.update({
        //       where: { userId: existingRequest.studentId },
        //       data: {
        //         organizationId: organization.id,
        //         level: existingRequest.level,
        //         progress: existingRequest.progress,
        //         workPlace: existingRequest.school.address || '',
        //         studyAt: existingRequest.level || '',
        //         liveIn: existingRequest.student.address || '',
        //         bio: existingRequest.student.bio || '',
        //       },
        //     });
        //   } else {
        //     await prisma.person.create({
        //       data: {
        //         userId: existingRequest.studentId,
        //         organizationId: organization.id,
        //         level: existingRequest.level,
        //         progress: existingRequest.progress,
        //         workPlace: existingRequest.school.address || '',
        //         studyAt: existingRequest.level || '',
        //         liveIn: existingRequest.student.address || '',
        //         bio: existingRequest.student.bio || '',
        //       },
        //     });
        //   }
        // }
        // if (
        //   data.status === StudentRequestStatus.APPROVED &&
        //   result.progress === 'LICENSED'
        // ) {
        //   await notifyUser({
        //     title: 'You are now licensed!',
        //     body: `${(result.school as any)?.fullName ?? 'Your school'} approved you as a licensed student.`,
        //     receiverId: result.student.id,
        //     senderId: requester.id,
        //     type: NotificationType.LICENSED,
        //   });
        // }
        return result;
    }
    catch (error) {
        if (error instanceof ApiErrors_1.default) {
            throw error;
        }
        throw error;
    }
};
exports.studentRequestService = {
    createStudentRequest,
    getStudentRequestList,
    getStudentRequestById,
    updateStudentRequest,
    updateStudentRequestStatus,
    deleteStudentRequest,
};
