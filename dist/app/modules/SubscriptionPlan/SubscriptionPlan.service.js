"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.subscriptionPlanService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const ApiErrors_1 = __importDefault(require("../../../errors/ApiErrors"));
const createSubscriptionPlan = async (data, requester) => {
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    if (!isAdmin) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Only admin can create subscription plan');
    }
    try {
        const result = await prisma_1.default.subscriptionPlan.create({
            data: {
                ...data,
            },
        });
        return result;
    }
    catch (error) {
        if (error?.code === 'P2002') {
            throw new ApiErrors_1.default(http_status_1.default.CONFLICT, 'Subscription plan with this name already exists');
        }
        throw error;
    }
};
const getSubscriptionPlanList = async () => {
    const result = await prisma_1.default.subscriptionPlan.findMany({
        orderBy: { createdAt: 'desc' },
    });
    return result;
};
const getSubscriptionPlanById = async (id) => {
    const result = await prisma_1.default.subscriptionPlan.findUnique({ where: { id } });
    if (!result) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Subscription plan not found');
    }
    return result;
};
const getSubscriptionsByUser = async (userId) => {
    const result = await prisma_1.default.userSubscription.findMany({
        where: { userId },
        include: {
            subscriptionPlan: true,
        },
        orderBy: {
            createdAt: 'desc',
        },
    });
    return result;
};
const buySubscription = async (planId, requester, stripeSubscriptionId) => {
    const plan = await prisma_1.default.subscriptionPlan.findUnique({
        where: { id: planId },
    });
    if (!plan) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Subscription plan not found');
    }
    const now = new Date();
    const endDate = new Date(now);
    if (plan.interval === 'day') {
        endDate.setDate(endDate.getDate() + plan.intervalCount);
    }
    else if (plan.interval === 'week') {
        endDate.setDate(endDate.getDate() + 7 * plan.intervalCount);
    }
    else if (plan.interval === 'month') {
        endDate.setMonth(endDate.getMonth() + plan.intervalCount);
    }
    else if (plan.interval === 'year') {
        endDate.setFullYear(endDate.getFullYear() + plan.intervalCount);
    }
    else {
        endDate.setDate(endDate.getDate() + plan.intervalCount);
    }
    const userId = requester.id;
    const result = await prisma_1.default.userSubscription.create({
        data: {
            userId,
            subscriptionPlanId: plan.id,
            amount: plan.price,
            status: 'active',
            stripeSubscriptionId: stripeSubscriptionId ?? '',
            startDate: now,
            endDate,
        },
        include: {
            subscriptionPlan: true,
        },
    });
    await prisma_1.default.user.update({
        where: { id: userId },
        data: {
            subscriptionPlanId: plan.id,
            isPayment: true,
            stripeSubscriptionId: result.stripeSubscriptionId,
            isApproved: true,
        },
    });
    return result;
};
const updateSubscriptionPlan = async (id, data, requester) => {
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    if (!isAdmin) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Only admin can update subscription plan');
    }
    try {
        const existingPlan = await prisma_1.default.subscriptionPlan.findUnique({ where: { id } });
        if (!existingPlan) {
            throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Subscription plan not found');
        }
        const result = await prisma_1.default.subscriptionPlan.update({
            where: { id },
            data: data,
        });
        return result;
    }
    catch (error) {
        if (error instanceof ApiErrors_1.default) {
            throw error;
        }
        if (error?.code === 'P2002') {
            throw new ApiErrors_1.default(http_status_1.default.CONFLICT, 'Subscription plan with this name already exists');
        }
        throw error;
    }
};
const deleteSubscriptionPlan = async (id, requester) => {
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    if (!isAdmin) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Only admin can delete subscription plan');
    }
    const existingPlan = await prisma_1.default.subscriptionPlan.findUnique({ where: { id } });
    if (!existingPlan) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Subscription plan not found');
    }
    const deletedItem = await prisma_1.default.subscriptionPlan.delete({
        where: { id },
    });
    return deletedItem;
};
exports.subscriptionPlanService = {
    createSubscriptionPlan,
    buySubscription,
    getSubscriptionPlanList,
    getSubscriptionsByUser,
    getSubscriptionPlanById,
    updateSubscriptionPlan,
    deleteSubscriptionPlan,
};
