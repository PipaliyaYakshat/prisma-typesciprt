"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StudentRequestValidation = void 0;
const zod_1 = require("zod");
const createSchema = zod_1.z.object({
    body: zod_1.z.object({
        schoolId: zod_1.z.string().min(1, 'School ID is required'),
        level: zod_1.z.string().optional(),
        progress: zod_1.z.enum(['PROFESSIONAL', 'LICENSED', 'ENROLLED']).optional(),
    }),
});
const updateSchema = zod_1.z.object({
    body: zod_1.z.object({
        level: zod_1.z.string().optional(),
        progress: zod_1.z.enum(['PROFESSIONAL', 'LICENSED', 'ENROLLED']).optional(),
    }),
});
const updateStatusSchema = zod_1.z.object({
    body: zod_1.z.object({
        status: zod_1.z.enum(['APPROVED', 'DENIED'], {
            message: 'Status must be either APPROVED or DENIED',
        }),
    }),
});
exports.StudentRequestValidation = {
    createSchema,
    updateSchema,
    updateStatusSchema,
};
