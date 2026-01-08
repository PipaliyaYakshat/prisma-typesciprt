import { NotificationType } from '@prisma/client';
import { z } from 'zod';

const sendSingleSchema = z.object({
	body: z.object({
		title: z.string().trim().min(1, 'Title is required'),
		body: z.string().trim().min(1, 'Body is required'),
		receiverId: z.string().min(1, 'receiverId is required'),
		type: z.nativeEnum(NotificationType).optional(),
	}),
});

const sendMultipleSchema = z.object({
	body: z.object({
		title: z.string().trim().min(1, 'Title is required'),
		body: z.string().trim().min(1, 'Body is required'),
		friendsIds: z.array(z.string().min(1)).min(1, 'friendsIds must contain at least one id'),
		type: z.nativeEnum(NotificationType).optional(),
	}),
});

export const NotificationValidation = {
	sendSingleSchema,
	sendMultipleSchema,
};


