"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostValidation = void 0;
const zod_1 = require("zod");
const createSchema = zod_1.z.object({
    body: zod_1.z.object({
        text: zod_1.z.string().trim().optional(),
        position: zod_1.z.string().trim().optional(),
        category: zod_1.z.enum(['NORMAL', 'HIRE']).optional(),
        photos: zod_1.z.array(zod_1.z.string().url()).optional(),
        videos: zod_1.z.array(zod_1.z.string().url()).optional(),
    }),
});
const updateSchema = zod_1.z.object({
    body: zod_1.z.object({
        text: zod_1.z.string().trim().optional(),
        position: zod_1.z.string().trim().optional(),
        category: zod_1.z.enum(['NORMAL', 'HIRE']).optional(),
        photos: zod_1.z.array(zod_1.z.string().url()).optional(),
        videos: zod_1.z.array(zod_1.z.string().url()).optional(),
        isBlocked: zod_1.z.boolean().optional(),
    }),
});
exports.PostValidation = {
    createSchema,
    updateSchema,
};
