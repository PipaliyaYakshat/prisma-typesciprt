"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.jobApplicationService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const client_1 = require("@prisma/client");
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const ApiErrors_1 = __importDefault(require("../../../errors/ApiErrors"));
const notificationDispatcher_1 = require("../../../shared/notificationDispatcher");
const db = prisma_1.default;
const createApplication = async (data, requester) => {
    const post = await db.post.findUnique({
        where: { id: data.postId },
        select: {
            id: true,
            userId: true,
            category: true,
            isDeleted: true,
        },
    });
    if (!post || post.isDeleted) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "Post not found");
    }
    if (post.category !== "HIRE") {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, "Applications are allowed only for HIRE posts");
    }
    const exists = await db.jobApplication.findUnique({
        where: {
            candidateId_postId: {
                candidateId: requester.id,
                postId: data.postId,
            },
        },
    });
    if (exists) {
        throw new ApiErrors_1.default(http_status_1.default.CONFLICT, "You already applied to this post");
    }
    const result = await db.jobApplication.create({
        data: {
            candidateId: requester.id,
            postId: data.postId,
            fullName: data.fullName,
            email: data.email,
            phoneNumber: data.phoneNumber,
            collegeName: data.collegeName,
            yearsOfExperience: data.yearsOfExperience ?? null,
            expectedSalary: data.expectedSalary,
            location: data.location,
            resume: data.resume,
        },
    });
    if (post.userId && post.userId !== requester.id) {
        const applicantName = data.fullName ?? null;
        await (0, notificationDispatcher_1.notifyUser)({
            title: "New job application",
            body: applicantName
                ? `${applicantName} applied to your job post.`
                : "You received a new job application.",
            receiverId: post.userId,
            senderId: requester.id,
            type: client_1.NotificationType.APPLICATION,
        });
    }
    //   console.log("post.userId ==>> ",post.userId);
    //   console.log("requesterIds ==>> ",requester.id);
    return result;
};
const getMyApplications = async (requester) => {
    const applications = await db.jobApplication.findMany({
        where: { candidateId: requester.id },
        orderBy: { createdAt: 'desc' },
        include: {
            post: true,
        },
    });
    return applications;
};
const getApplicationsByPost = async (postId, requester) => {
    const post = await db.post.findUnique({ where: { id: postId } });
    if (!post) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Post not found');
    }
    if (post.category !== 'HIRE') {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, 'Applications are allowed only for HIRE posts');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isOwner = post.userId === requester.id;
    if (!isAdmin && !isOwner) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only owner or admin can view applications');
    }
    const applications = await db.jobApplication.findMany({
        where: { postId },
        orderBy: { createdAt: 'desc' },
        include: {
            candidate: true,
        },
    });
    return applications;
};
const getApplicationById = async (id, requester) => {
    const app = await db.jobApplication.findUnique({ where: { id } });
    if (!app) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Application not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isOwner = app.candidateId === requester.id;
    if (!isAdmin && !isOwner) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden');
    }
    return app;
};
const updateApplication = async (id, data, requester) => {
    const existing = await db.jobApplication.findUnique({ where: { id } });
    if (!existing) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Application not found');
    }
    const targetPost = await db.post.findUnique({ where: { id: existing.postId } });
    if (!targetPost) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Post not found');
    }
    if (targetPost.category !== 'HIRE') {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, 'Applications are allowed only for HIRE posts');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isOwner = existing.candidateId === requester.id;
    if (!isAdmin && !isOwner) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only owner or admin can update');
    }
    const updated = await db.jobApplication.update({
        where: { id },
        data: {
            ...(data.fullName !== undefined ? { fullName: data.fullName } : {}),
            ...(data.email !== undefined ? { email: data.email } : {}),
            ...(data.phoneNumber !== undefined ? { phoneNumber: data.phoneNumber } : {}),
            ...(data.collegeName !== undefined ? { collegeName: data.collegeName } : {}),
            ...(data.yearsOfExperience !== undefined ? { yearsOfExperience: data.yearsOfExperience } : {}),
            ...(data.expectedSalary !== undefined ? { expectedSalary: data.expectedSalary } : {}),
            ...(data.location !== undefined ? { location: data.location } : {}),
            ...(data.resume !== undefined ? { resume: data.resume } : {}),
        },
    });
    return updated;
};
const deleteApplication = async (id, requester) => {
    const existing = await db.jobApplication.findUnique({ where: { id } });
    if (!existing) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Application not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isOwner = existing.candidateId === requester.id;
    if (!isAdmin && !isOwner) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only owner or admin can delete');
    }
    const deleted = await db.jobApplication.delete({ where: { id } });
    return deleted;
};
const getAllApplications = async (requester, filter) => {
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const whereBase = {
        ...(filter?.postId ? { postId: filter.postId } : {}),
        ...(filter?.candidateId ? { candidateId: filter.candidateId } : {}),
        post: {
            ...(filter?.postId ? {} : {}),
            category: 'HIRE',
            ...(isAdmin ? {} : { userId: requester.id }),
        },
    };
    const items = await db.jobApplication.findMany({
        where: whereBase,
        orderBy: { createdAt: 'desc' },
        include: { candidate: true, post: true },
    });
    return items;
};
exports.jobApplicationService = {
    createApplication,
    getMyApplications,
    getApplicationsByPost,
    getApplicationById,
    updateApplication,
    deleteApplication,
    getAllApplications,
};
