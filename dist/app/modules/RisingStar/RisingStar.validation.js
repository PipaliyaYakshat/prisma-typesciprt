"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RisingStarValidation = void 0;
const zod_1 = require("zod");
const createSchema = zod_1.z.object({
    body: zod_1.z.object({
        studentId: zod_1.z.string().min(1, 'Student ID is required'),
        schoolId: zod_1.z.string().min(1, 'School ID is required'),
    }),
});
const updateSchema = zod_1.z.object({
    body: zod_1.z.object({
        studentId: zod_1.z.string().min(1).optional(),
        schoolId: zod_1.z.string().min(1).optional(),
    }),
});
exports.RisingStarValidation = {
    createSchema,
    updateSchema,
};
