"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationValidation = void 0;
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
const sendSingleSchema = zod_1.z.object({
    body: zod_1.z.object({
        title: zod_1.z.string().trim().min(1, 'Title is required'),
        body: zod_1.z.string().trim().min(1, 'Body is required'),
        receiverId: zod_1.z.string().min(1, 'receiverId is required'),
        type: zod_1.z.nativeEnum(client_1.NotificationType).optional(),
    }),
});
const sendMultipleSchema = zod_1.z.object({
    body: zod_1.z.object({
        title: zod_1.z.string().trim().min(1, 'Title is required'),
        body: zod_1.z.string().trim().min(1, 'Body is required'),
        friendsIds: zod_1.z.array(zod_1.z.string().min(1)).min(1, 'friendsIds must contain at least one id'),
        type: zod_1.z.nativeEnum(client_1.NotificationType).optional(),
    }),
});
exports.NotificationValidation = {
    sendSingleSchema,
    sendMultipleSchema,
};
