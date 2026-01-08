import { z } from 'zod';

const sendRequestSchema = z.object({
  body: z.object({
    followingId: z.string().min(1, 'Following ID is required'),
  }),
});

const acceptRejectRequestSchema = z.object({
  body: z.object({
    followerId: z.string().min(1, 'Follower ID is required'),
  }),
});

export const FollowValidation = {
  sendRequestSchema,
  acceptRejectRequestSchema,
};

