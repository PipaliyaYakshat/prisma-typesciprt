import { z } from 'zod';

const createSchema = z.object({
  body: z.object({
    image: z.string().min(1, 'Image URL is required').trim(),
  }),
});

const updateSchema = z.object({
  body: z.object({
    image: z.string().min(1).trim().optional(),
  }),
});

export const GalleryValidation = {
  createSchema,
  updateSchema,
};

