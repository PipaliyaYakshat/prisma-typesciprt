"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.levelService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const ApiErrors_1 = __importDefault(require("../../../errors/ApiErrors"));
const createLevel = async (data, requester) => {
    try {
        const result = await prisma_1.default.level.create({
            data: {
                ...data,
                createdById: requester.id,
            },
        });
        return result;
    }
    catch (error) {
        if (error?.code === 'P2002') {
            throw new ApiErrors_1.default(http_status_1.default.CONFLICT, 'Level with this title already exists');
        }
        throw error;
    }
};
const getLevelList = async () => {
    const result = await prisma_1.default.level.findMany({
        orderBy: { createdAt: 'desc' },
    });
    return result;
};
const getLevelById = async (id) => {
    const result = await prisma_1.default.level.findUnique({ where: { id } });
    if (!result) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Level not found');
    }
    return result;
};
const updateLevel = async (id, data, requester) => {
    try {
        const existingLevel = (await prisma_1.default.level.findUnique({ where: { id } }));
        if (!existingLevel) {
            throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Level not found');
        }
        const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
        const isOwner = existingLevel.createdById === requester.id;
        if (!isAdmin && !isOwner) {
            throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only owner or admin can update');
        }
        const result = await prisma_1.default.level.update({
            where: { id },
            data,
        });
        return result;
    }
    catch (error) {
        if (error instanceof ApiErrors_1.default) {
            throw error;
        }
        if (error?.code === 'P2002') {
            throw new ApiErrors_1.default(http_status_1.default.CONFLICT, 'Level with this title already exists');
        }
        throw error;
    }
};
const deleteLevel = async (id, requester) => {
    const existingLevel = (await prisma_1.default.level.findUnique({ where: { id } }));
    if (!existingLevel) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Level not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isOwner = existingLevel.createdById === requester.id;
    if (!isAdmin && !isOwner) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only owner or admin can delete');
    }
    const deletedItem = await prisma_1.default.level.delete({
        where: { id },
    });
    return deletedItem;
};
exports.levelService = {
    createLevel,
    getLevelList,
    getLevelById,
    updateLevel,
    deleteLevel,
};
