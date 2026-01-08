import express from 'express';
import { authenticate, authorizeRoles } from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { ReportPostController } from './ReportPost.controller';
import { ReportPostValidation } from './ReportPost.validation';
import { UserRole } from "@prisma/client";

const router = express.Router();

router.post(
  '/',
  authenticate,
  validateRequest(ReportPostValidation.createSchema),
  ReportPostController.createReportPost
);

router.get('/:id', authenticate, authorizeRoles(UserRole.ADMIN, UserRole.SUPER_ADMIN), ReportPostController.getReportPostById);
router.get('/post/:postId', authenticate, authorizeRoles(UserRole.ADMIN, UserRole.SUPER_ADMIN), ReportPostController.getAllReportsByPostId);

router.put(
  '/:id',
  authenticate,
  validateRequest(ReportPostValidation.updateSchema),
  ReportPostController.updateReportPost
);

router.delete('/:id', authenticate, authorizeRoles(UserRole.ADMIN, UserRole.SUPER_ADMIN), ReportPostController.deleteReportPost);

export const reportPostRoutes = router;

