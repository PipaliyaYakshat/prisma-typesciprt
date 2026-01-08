"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JobApplicationValidation = void 0;
const zod_1 = require("zod");
const createSchema = zod_1.z.object({
    body: zod_1.z.object({
        postId: zod_1.z.string().min(1, 'postId is required').trim(),
        fullName: zod_1.z.string().min(1).trim(),
        email: zod_1.z.string().email().trim(),
        phoneNumber: zod_1.z.string().min(1).trim(),
        collegeName: zod_1.z.string().min(1).trim(),
        yearsOfExperience: zod_1.z.string().trim().optional(),
        expectedSalary: zod_1.z.string().min(1).trim(),
        location: zod_1.z.string().min(1).trim(),
        resume: zod_1.z.string().url('resume must be a valid url').min(1).trim(),
    }),
});
const updateSchema = zod_1.z.object({
    body: zod_1.z.object({
        fullName: zod_1.z.string().trim().optional(),
        email: zod_1.z.string().email().trim().optional(),
        phoneNumber: zod_1.z.string().trim().optional(),
        collegeName: zod_1.z.string().trim().optional(),
        yearsOfExperience: zod_1.z.string().trim().optional(),
        expectedSalary: zod_1.z.string().trim().optional(),
        location: zod_1.z.string().trim().optional(),
        resume: zod_1.z.string().url().trim().optional(),
    }),
});
exports.JobApplicationValidation = {
    createSchema,
    updateSchema,
};
