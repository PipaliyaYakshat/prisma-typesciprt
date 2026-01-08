"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionPlanValidation = void 0;
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
const createSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().min(1, 'Name is required').trim(),
        category: zod_1.z.nativeEnum(client_1.UserRole),
        interval: zod_1.z.string().min(1, 'Interval is required').trim(),
        intervalCount: zod_1.z.number().int().positive('Interval count must be positive'),
        feature: zod_1.z.any(),
        price: zod_1.z.number().nonnegative('Price must be non-negative'),
        stripePriceId: zod_1.z.string().min(1, 'Stripe price id is required').trim(),
        trialDays: zod_1.z.number().int().nonnegative('Trial days must be non-negative'),
        studentLimit: zod_1.z.number().int().positive('Student limit must be positive').nullable().optional(),
    }),
});
const updateSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().min(1).trim().optional(),
        category: zod_1.z.nativeEnum(client_1.UserRole).optional(),
        interval: zod_1.z.string().min(1).trim().optional(),
        intervalCount: zod_1.z.number().int().positive().optional(),
        feature: zod_1.z.any().optional(),
        price: zod_1.z.number().nonnegative().optional(),
        stripePriceId: zod_1.z.string().min(1).trim().optional(),
        trialDays: zod_1.z.number().int().nonnegative().optional(),
        studentLimit: zod_1.z.number().int().positive().nullable().optional(),
    }),
});
exports.SubscriptionPlanValidation = {
    createSchema,
    updateSchema,
};
