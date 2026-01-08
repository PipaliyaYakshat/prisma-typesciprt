import { z } from 'zod';

const createSchema = z.object({
  body: z.object({
    image: z.string().min(1, 'Image is required').trim(),
    title: z.string().min(1, 'Title is required').trim(),
    category: z.string().min(1, 'Category is required').trim(),
  }),
});

const makeBioSchema = z.object({
  body: z.object({
    prompt: z.string().min(5, 'Prompt is required').trim(),
  }),
});

const updateSchema = z.object({
  body: z.object({
    image: z.string().min(1).trim().optional(),
    title: z.string().min(1).trim().optional(),
    category: z.string().min(1).trim().optional(),
  }),
});

export const PortfolioValidation = {
  createSchema,
  makeBioSchema,
  updateSchema,
};


