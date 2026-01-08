import { z } from 'zod';

const createSchema = z.object({
  body: z.object({
    pdf: z.string().min(1, 'PDF url is required').trim(),
  }),
});

const updateSchema = z.object({
  body: z.object({
    pdf: z.string().min(1).trim().optional(),
  }),
});

export const ResumeValidation = {
  createSchema,
  updateSchema,
};


