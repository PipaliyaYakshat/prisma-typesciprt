import { NotificationType } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiErrors';
import prisma from '../../../shared/prisma';
import admin from './firebaseAdmin';

const db = prisma as any;

interface SendSinglePayload {
	title: string;
	body: string;
	receiverId: string;
	senderId: string;
	type?: NotificationType;
}

interface SendMultiplePayload {
	title: string;
	body: string;
	friendsIds: string[];
	senderId: string;
	type?: NotificationType;
}

const sendSingleNotification = async (payload: SendSinglePayload) => {
	const { title, body, receiverId, senderId, type } = payload;
	const notificationType = type ?? NotificationType.NORMAL;

	if (!title?.trim() || !body?.trim()) {
		throw new ApiError(httpStatus.BAD_REQUEST, 'Title and body are required');
	}

	const receiver = await db.user.findUnique({
		where: { id: receiverId },
		select: { id: true, fcmToken: true },
	});
	if (!receiver) {
		throw new ApiError(httpStatus.NOT_FOUND, 'Receiver not found');
	}
	if (!receiver.fcmToken) {
		throw new ApiError(httpStatus.BAD_REQUEST, 'Receiver does not have a valid FCM token');
	}

	const message = {
		notification: { title, body },
		token: receiver.fcmToken as string,
	};
	const response = await admin.messaging().send(message);

	const notification = await db.notification.create({
		data: {
			receiverId,
			senderId,
			title,
			body,
			type: notificationType,
		},
	});

	return {
		messageId: response,
		notification,
	};
};

const sendMultipleNotifications = async (payload: SendMultiplePayload) => {
	const { title, body, friendsIds, senderId, type } = payload;
	const notificationType = type ?? NotificationType.NORMAL;

	if (!title?.trim() || !body?.trim()) {
		throw new ApiError(httpStatus.BAD_REQUEST, 'Title and body are required');
	}
	if (!Array.isArray(friendsIds) || friendsIds.length === 0) {
		throw new ApiError(httpStatus.BAD_REQUEST, 'At least one receiver is required');
	}

	const users = await db.user.findMany({
		where: {
			id: { in: friendsIds },
			fcmToken: { not: null },
		},
		select: { id: true, fcmToken: true },
	});
	if (users.length === 0) {
		throw new ApiError(httpStatus.NOT_FOUND, 'No users found with valid FCM tokens');
	}

	const tokens = users
		.map((u: { id: string; fcmToken: string | null }) => u.fcmToken as string)
		.filter(Boolean);

	const multicast = {
		notification: { title, body },
		tokens,
	};

	const response = await admin.messaging().sendEachForMulticast(multicast);

	const successfulUsers = response.responses
		.map((res, i) => (res.success ? users[i] : null))
		.filter((u): u is { id: string; fcmToken: string } => !!u);

	if (successfulUsers.length > 0) {
		await db.notification.createMany({
			data: successfulUsers.map(u => ({
				receiverId: u.id,
				senderId,
				title,
				body,
				type: notificationType,
			})),
		});
	}

	const failedTokens = response.responses
		.map((res, i) => (!res.success ? tokens[i] : null))
		.filter((t): t is string => !!t);

	return {
		totalRequested: tokens.length,
		successCount: response.successCount,
		failureCount: response.failureCount,
		failedTokens,
	};
};

const getNotifications = async (userId: string) => {
	await db.notification.updateMany({
		where: { receiverId: userId, isRead: false },
		data: { isRead: true },
	});

	const list = await db.notification.findMany({
		where: { receiverId: userId },
		orderBy: { createdAt: 'desc' },
		include: {
			sender: {
				select: { id: true, fullName: true, profileImage: true, role: true },
			},
		},
	});
	return list;
};

const getNotificationById = async (id: string, userId: string) => {
	const item = await db.notification.findUnique({
		where: { id },
		include: {
			sender: {
				select: { id: true, fullName: true, profileImage: true, role: true },
			},
			receiver: { select: { id: true } },
		},
	});
	if (!item) {
		throw new ApiError(httpStatus.NOT_FOUND, 'Notification not found');
	}
	if (item.receiverId !== userId) {
		throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden');
	}

	if (!item.isRead) {
		await db.notification.update({
			where: { id },
			data: { isRead: true },
		});
	}

	return item;
};


export const notificationService = {
	sendSingleNotification,
	sendMultipleNotifications,
	getNotifications,
	getNotificationById,
};


