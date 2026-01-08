"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportPostValidation = void 0;
const zod_1 = require("zod");
const createSchema = zod_1.z.object({
    body: zod_1.z.object({
        postId: zod_1.z.string().min(1, 'Post ID is required'),
        reason: zod_1.z.string().trim().min(1, 'Reason is required'),
    }),
});
const updateSchema = zod_1.z.object({
    body: zod_1.z.object({
        reason: zod_1.z.string().trim().min(1, 'Reason is required'),
    }),
});
exports.ReportPostValidation = {
    createSchema,
    updateSchema,
};
