"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentValidation = void 0;
const zod_1 = require("zod");
const createSchema = zod_1.z.object({
    body: zod_1.z.object({
        text: zod_1.z.string().trim().min(1, 'Comment text is required'),
        postId: zod_1.z.string().min(1, 'Post ID is required'),
    }),
});
const updateSchema = zod_1.z.object({
    body: zod_1.z.object({
        text: zod_1.z.string().trim().min(1, 'Comment text is required'),
    }),
});
exports.CommentValidation = {
    createSchema,
    updateSchema,
};
