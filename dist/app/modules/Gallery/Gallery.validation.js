"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GalleryValidation = void 0;
const zod_1 = require("zod");
const createSchema = zod_1.z.object({
    body: zod_1.z.object({
        image: zod_1.z.string().min(1, 'Image URL is required').trim(),
    }),
});
const updateSchema = zod_1.z.object({
    body: zod_1.z.object({
        image: zod_1.z.string().min(1).trim().optional(),
    }),
});
exports.GalleryValidation = {
    createSchema,
    updateSchema,
};
