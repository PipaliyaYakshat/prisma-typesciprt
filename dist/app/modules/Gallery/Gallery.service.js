"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.galleryService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const ApiErrors_1 = __importDefault(require("../../../errors/ApiErrors"));
const db = prisma_1.default;
const createGallery = async (data, requester) => {
    const result = await db.gallery.create({
        data: {
            ...data,
            userId: requester.id,
        },
        include: {
            user: {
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
const getAllGalleries = async (filter) => {
    const where = {};
    if (filter?.userId) {
        where.userId = filter.userId;
    }
    const result = await db.gallery.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include: {
            user: {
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
const getMyGalleries = async (requester) => {
    const result = await db.gallery.findMany({
        where: { userId: requester.id },
        orderBy: { createdAt: 'desc' },
        include: {
            user: {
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
const getAllGalleriesByUserId = async (userId) => {
    const user = await db.user.findUnique({
        where: { id: userId },
    });
    if (!user || user.isDeleted) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'User not found');
    }
    const result = await db.gallery.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        include: {
            user: {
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
const getGalleryById = async (id) => {
    const result = await db.gallery.findUnique({
        where: { id },
        include: {
            user: {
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
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Gallery item not found');
    }
    return result;
};
const updateGallery = async (id, data, requester) => {
    const existing = await db.gallery.findUnique({ where: { id } });
    if (!existing) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Gallery item not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isOwner = existing.userId === requester.id;
    if (!isAdmin && !isOwner) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only owner or admin can update');
    }
    const result = await db.gallery.update({
        where: { id },
        data,
        include: {
            user: {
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
const deleteGallery = async (id, requester) => {
    const existing = await db.gallery.findUnique({ where: { id } });
    if (!existing) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Gallery item not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isOwner = existing.userId === requester.id;
    if (!isAdmin && !isOwner) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only owner or admin can delete');
    }
    const result = await db.gallery.delete({
        where: { id },
    });
    return result;
};
exports.galleryService = {
    createGallery,
    getAllGalleries,
    getMyGalleries,
    getAllGalleriesByUserId,
    getGalleryById,
    updateGallery,
    deleteGallery,
};
