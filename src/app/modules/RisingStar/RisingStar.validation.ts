import { z } from 'zod';

const createSchema = z.object({
  body: z.object({
    studentId: z.string().min(1, 'Student ID is required'),
    schoolId: z.string().min(1, 'School ID is required'),
  }),
});

const updateSchema = z.object({
  body: z.object({
    studentId: z.string().min(1).optional(),
    schoolId: z.string().min(1).optional(),
  }),
});

export const RisingStarValidation = {
  createSchema,
  updateSchema,
};

