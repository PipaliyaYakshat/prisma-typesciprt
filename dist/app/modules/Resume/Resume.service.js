"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resumeService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const ApiErrors_1 = __importDefault(require("../../../errors/ApiErrors"));
const createResume = async (data, requester) => {
    const existing = await prisma_1.default.resume.findUnique({ where: { userId: requester.id } });
    if (existing) {
        throw new ApiErrors_1.default(http_status_1.default.CONFLICT, 'Resume already exists for this user');
    }
    const result = await prisma_1.default.resume.create({
        data: {
            ...data,
            userId: requester.id,
        },
    });
    return result;
};
const getResumeList = async (filter) => {
    const result = await prisma_1.default.resume.findMany({
        where: {
            userId: filter?.userId,
        },
        orderBy: { createdAt: 'desc' },
    });
    return result;
};
const getResumeByUserId = async (userId) => {
    const result = await prisma_1.default.resume.findUnique({ where: { userId } });
    if (!result) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Resume not found');
    }
    return result;
};
const getMyResume = async (requester) => {
    const result = await prisma_1.default.resume.findUnique({ where: { userId: requester.id } });
    if (!result) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Resume not found');
    }
    return result;
};
const getResumeById = async (id) => {
    const result = await prisma_1.default.resume.findUnique({ where: { id } });
    if (!result) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Resume not found');
    }
    return result;
};
const updateResume = async (id, data, requester) => {
    const existing = await prisma_1.default.resume.findUnique({ where: { id } });
    if (!existing) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Resume not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isOwner = existing.userId === requester.id;
    if (!isAdmin && !isOwner) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only owner or admin can update');
    }
    const result = await prisma_1.default.resume.update({ where: { id }, data });
    return result;
};
const deleteResume = async (id, requester) => {
    const existing = await prisma_1.default.resume.findUnique({ where: { id } });
    if (!existing) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Resume not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isOwner = existing.userId === requester.id;
    if (!isAdmin && !isOwner) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only owner or admin can delete');
    }
    const deleted = await prisma_1.default.resume.delete({ where: { id } });
    return deleted;
};
exports.resumeService = {
    createResume,
    getResumeList,
    getResumeByUserId,
    getMyResume,
    getResumeById,
    updateResume,
    deleteResume,
};
