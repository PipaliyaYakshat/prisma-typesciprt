import { z } from 'zod';

const createSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required').trim(),
  }),
});

const updateSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required').trim().optional(),
  }),
});

export const LevelValidation = {
  createSchema,
  updateSchema,
};