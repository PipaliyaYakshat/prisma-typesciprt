"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FollowValidation = void 0;
const zod_1 = require("zod");
const sendRequestSchema = zod_1.z.object({
    body: zod_1.z.object({
        followingId: zod_1.z.string().min(1, 'Following ID is required'),
    }),
});
const acceptRejectRequestSchema = zod_1.z.object({
    body: zod_1.z.object({
        followerId: zod_1.z.string().min(1, 'Follower ID is required'),
    }),
});
exports.FollowValidation = {
    sendRequestSchema,
    acceptRejectRequestSchema,
};
