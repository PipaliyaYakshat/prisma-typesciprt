import express from 'express';
import { authenticate } from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { NotificationController } from './Notification.controller';
import { NotificationValidation } from './Notification.validation';

const router = express.Router();

router.post(
	'/send-single',
	authenticate,
	validateRequest(NotificationValidation.sendSingleSchema),
	NotificationController.sendSingle
);

router.post(
	'/send-multiple',
	authenticate,
	validateRequest(NotificationValidation.sendMultipleSchema),
	NotificationController.sendMultiple
);

router.get('/', authenticate, NotificationController.getMine);

router.get('/:id', authenticate, NotificationController.getById);

export const notificationRoutes = router;


