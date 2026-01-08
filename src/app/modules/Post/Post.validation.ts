import { z } from 'zod';

const createSchema = z.object({
  body: z.object({
    text: z.string().trim().optional(),
    position: z.string().trim().optional(),
    category: z.enum(['NORMAL', 'HIRE']).optional(),
    photos: z.array(z.string().url()).optional(),
    videos: z.array(z.string().url()).optional(),
  }),
});

const updateSchema = z.object({
  body: z.object({
    text: z.string().trim().optional(),
    position: z.string().trim().optional(),
    category: z.enum(['NORMAL', 'HIRE']).optional(),
    photos: z.array(z.string().url()).optional(),
    videos: z.array(z.string().url()).optional(),
    isBlocked: z.boolean().optional(),
  }),
});

export const PostValidation = {
  createSchema,
  updateSchema,
};


