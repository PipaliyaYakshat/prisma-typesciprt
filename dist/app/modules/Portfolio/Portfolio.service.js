"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.portfolioService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const ApiErrors_1 = __importDefault(require("../../../errors/ApiErrors"));
const aiPromt_1 = require("../../../shared/aiPromt");
const createPortfolio = async (data, requester) => {
    const result = await prisma_1.default.portfolio.create({
        data: {
            ...data,
            userId: requester.id,
        },
    });
    return result;
};
const createPortfolios = async (data, requester) => {
    const results = await Promise.all(data.images.map((img) => prisma_1.default.portfolio.create({
        data: {
            image: img,
            title: data.title,
            category: data.category,
            userId: requester.id,
        },
    })));
    return results;
};
const getPortfolioList = async (filter) => {
    const result = await prisma_1.default.portfolio.findMany({
        where: {
            userId: filter?.userId,
            category: filter?.category,
        },
        orderBy: { createdAt: 'desc' },
    });
    return result;
};
const getPortfolioById = async (id) => {
    const result = await prisma_1.default.portfolio.findUnique({ where: { id } });
    if (!result) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Portfolio item not found');
    }
    return result;
};
const updatePortfolio = async (id, data, requester) => {
    const existing = await prisma_1.default.portfolio.findUnique({ where: { id } });
    if (!existing) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Portfolio item not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isOwner = existing.userId === requester.id;
    if (!isAdmin && !isOwner) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only owner or admin can update');
    }
    const result = await prisma_1.default.portfolio.update({ where: { id }, data });
    return result;
};
const deletePortfolio = async (id, requester) => {
    const existing = await prisma_1.default.portfolio.findUnique({ where: { id } });
    if (!existing) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Portfolio item not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isOwner = existing.userId === requester.id;
    if (!isAdmin && !isOwner) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only owner or admin can delete');
    }
    const deleted = await prisma_1.default.portfolio.delete({ where: { id } });
    return deleted;
};
const makeBio = async (prompt) => {
    try {
        const suggestions = await (0, aiPromt_1.aiSuggest)(prompt);
        return { suggestions };
    }
    catch (error) {
        console.error('Unable to generate bio suggestions', error);
        throw new ApiErrors_1.default(http_status_1.default.INTERNAL_SERVER_ERROR, 'Unable to generate bio suggestions at this time');
    }
};
exports.portfolioService = {
    createPortfolio,
    createPortfolios,
    getPortfolioList,
    getPortfolioById,
    updatePortfolio,
    deletePortfolio,
    makeBio
};
