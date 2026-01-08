import express from 'express';
import { authenticate, authorizeRoles } from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { ReportUserController } from './ReportUser.controller';
import { ReportUserValidation } from './ReportUser.validation';
import { UserRole } from "@prisma/client";

const router = express.Router();

router.post(
  '/',
  authenticate,
  validateRequest(ReportUserValidation.createSchema),
  ReportUserController.createReportUser
);

router.get('/', authenticate, authorizeRoles(UserRole.ADMIN, UserRole.SUPER_ADMIN), ReportUserController.getAllReportUsers);

router.get('/:id', authenticate, authorizeRoles(UserRole.ADMIN, UserRole.SUPER_ADMIN), ReportUserController.getReportUserById);

router.put(
  '/:id',
  authenticate,
  validateRequest(ReportUserValidation.updateSchema),
  ReportUserController.updateReportUser
);

router.delete('/:id', authenticate, authorizeRoles(UserRole.ADMIN, UserRole.SUPER_ADMIN), ReportUserController.deleteReportUser);

export const reportUserRoutes = router;

