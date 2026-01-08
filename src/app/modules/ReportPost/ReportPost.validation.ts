import { z } from 'zod';

const createSchema = z.object({
  body: z.object({
    postId: z.string().min(1, 'Post ID is required'),
    reason: z.string().trim().min(1, 'Reason is required'),
  }),
});

const updateSchema = z.object({
  body: z.object({
    reason: z.string().trim().min(1, 'Reason is required'),
  }),
});

export const ReportPostValidation = {
  createSchema,
  updateSchema,
};

