import { z } from 'zod';

const createSchema = z.object({
  body: z.object({
    reportedId: z.string().min(1, 'Reported user ID is required'),
    reason: z.string().trim().min(1, 'Reason is required'),
  }),
});

const updateSchema = z.object({
  body: z.object({
    reason: z.string().trim().min(1, 'Reason is required'),
  }),
});

export const ReportUserValidation = {
  createSchema,
  updateSchema,
};

