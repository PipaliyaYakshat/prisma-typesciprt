"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LevelValidation = void 0;
const zod_1 = require("zod");
const createSchema = zod_1.z.object({
    body: zod_1.z.object({
        title: zod_1.z.string().min(1, 'Title is required').trim(),
    }),
});
const updateSchema = zod_1.z.object({
    body: zod_1.z.object({
        title: zod_1.z.string().min(1, 'Title is required').trim().optional(),
    }),
});
exports.LevelValidation = {
    createSchema,
    updateSchema,
};
