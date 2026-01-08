"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PortfolioValidation = void 0;
const zod_1 = require("zod");
const createSchema = zod_1.z.object({
    body: zod_1.z.object({
        image: zod_1.z.string().min(1, 'Image is required').trim(),
        title: zod_1.z.string().min(1, 'Title is required').trim(),
        category: zod_1.z.string().min(1, 'Category is required').trim(),
    }),
});
const makeBioSchema = zod_1.z.object({
    body: zod_1.z.object({
        prompt: zod_1.z.string().min(5, 'Prompt is required').trim(),
    }),
});
const updateSchema = zod_1.z.object({
    body: zod_1.z.object({
        image: zod_1.z.string().min(1).trim().optional(),
        title: zod_1.z.string().min(1).trim().optional(),
        category: zod_1.z.string().min(1).trim().optional(),
    }),
});
exports.PortfolioValidation = {
    createSchema,
    makeBioSchema,
    updateSchema,
};
