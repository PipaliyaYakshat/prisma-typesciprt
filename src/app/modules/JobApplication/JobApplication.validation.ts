import { z } from 'zod';

const createSchema = z.object({
	body: z.object({
		postId: z.string().min(1, 'postId is required').trim(),
		fullName: z.string().min(1).trim(),
		email: z.string().email().trim(),
		phoneNumber: z.string().min(1).trim(),
		collegeName: z.string().min(1).trim(),
		yearsOfExperience: z.string().trim().optional(),
		expectedSalary: z.string().min(1).trim(),
		location: z.string().min(1).trim(),
		resume: z.string().url('resume must be a valid url').min(1).trim(),
	}),
});

const updateSchema = z.object({
	body: z.object({
		fullName: z.string().trim().optional(),
		email: z.string().email().trim().optional(),
		phoneNumber: z.string().trim().optional(),
		collegeName: z.string().trim().optional(),
		yearsOfExperience: z.string().trim().optional(),
		expectedSalary: z.string().trim().optional(),
		location: z.string().trim().optional(),
		resume: z.string().url().trim().optional(),
	}),
});

export const JobApplicationValidation = {
	createSchema,
	updateSchema,
};


