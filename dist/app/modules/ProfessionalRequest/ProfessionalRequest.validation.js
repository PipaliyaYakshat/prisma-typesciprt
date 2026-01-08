"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProfessionalRequestValidation = void 0;
const zod_1 = require("zod");
const createSchema = zod_1.z.object({
    body: zod_1.z.object({
        shopId: zod_1.z.string().min(1, 'Shop ID is required'),
    }),
});
const updateStatusSchema = zod_1.z.object({
    body: zod_1.z.object({
        status: zod_1.z.enum(['ACCEPTED', 'DECLINED'], {
            message: 'Status must be either ACCEPTED or DECLINED',
        }),
    }),
});
exports.ProfessionalRequestValidation = {
    createSchema,
    updateStatusSchema,
};
