import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { AuthenticatedRequest } from '../../middlewares/auth';
import { notificationService } from './Notification.service';

const sendSingle = catchAsync(async (req: AuthenticatedRequest, res) => {
	const requesterId = req.user!.id;
	const result = await notificationService.sendSingleNotification({
		title: req.body.title,
		body: req.body.body,
		receiverId: req.body.receiverId,
		senderId: requesterId,
		type: req.body.type,
	});
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: 'Notification sent successfully',
		data: result,
	});
});

const sendMultiple = catchAsync(async (req: AuthenticatedRequest, res) => {
	const requesterId = req.user!.id;
	const result = await notificationService.sendMultipleNotifications({
		title: req.body.title,
		body: req.body.body,
		friendsIds: req.body.friendsIds,
		senderId: requesterId,
		type: req.body.type,
	});
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: 'Notifications sent',
		data: result,
	});
});

const getMine = catchAsync(async (req: AuthenticatedRequest, res) => {
	const list = await notificationService.getNotifications(req.user!.id);
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: 'Notifications retrieved',
		data: list,
	});
});

const getById = catchAsync(async (req: AuthenticatedRequest, res) => {
	const item = await notificationService.getNotificationById(req.params.id, req.user!.id);
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: 'Notification retrieved',
		data: item,
	});
});

export const NotificationController = {
	sendSingle,
	sendMultiple,
	getMine,
	getById,
};


