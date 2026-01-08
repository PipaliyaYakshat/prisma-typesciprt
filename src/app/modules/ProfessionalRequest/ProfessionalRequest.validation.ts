import { z } from 'zod';

const createSchema = z.object({
  body: z.object({
    shopId: z.string().min(1, 'Shop ID is required'),
  }),
});

const updateStatusSchema = z.object({
  body: z.object({
    status: z.enum(['ACCEPTED', 'DECLINED'], {
      message: 'Status must be either ACCEPTED or DECLINED',
    }),
  }),
});

export const ProfessionalRequestValidation = {
  createSchema,
  updateStatusSchema,
};


