import { z } from 'zod';

const createSchema = z.object({
  body: z.object({
    schoolId: z.string().min(1, 'School ID is required'),
    level: z.string().min(1, 'Level is required'),
  }),
});

const updateSchema = z.object({
  body: z.object({
    level: z.string().min(1, 'Level is required'),
  }),
});

const updateStatusSchema = z.object({
  body: z.object({
    status: z.enum(['APPROVED', 'DENIED'], {
      message: 'Status must be either APPROVED or DENIED',
    }),
    progress: z.enum(['PROFESSIONAL', 'LICENSED', 'ENROLLED'], {
      message: 'Progress must be ENROLLED, PROFESSIONAL, or LICENSED',
    }),
  }),
});

export const StudentRequestValidation = {
  createSchema,
  updateSchema,
  updateStatusSchema,
};

