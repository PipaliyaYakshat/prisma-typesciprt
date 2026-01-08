"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResumeValidation = void 0;
const zod_1 = require("zod");
const createSchema = zod_1.z.object({
    body: zod_1.z.object({
        pdf: zod_1.z.string().min(1, 'PDF url is required').trim(),
    }),
});
const updateSchema = zod_1.z.object({
    body: zod_1.z.object({
        pdf: zod_1.z.string().min(1).trim().optional(),
    }),
});
exports.ResumeValidation = {
    createSchema,
    updateSchema,
};
