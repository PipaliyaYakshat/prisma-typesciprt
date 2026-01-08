import { z } from 'zod';

const createSchema = z.object({
  body: z.object({
    text: z.string().trim().min(1, 'Comment text is required'),
    postId: z.string().min(1, 'Post ID is required'),
  }),
});

const updateSchema = z.object({
  body: z.object({
    text: z.string().trim().min(1, 'Comment text is required'),
  }),
});

export const CommentValidation = {
  createSchema,
  updateSchema,
};

