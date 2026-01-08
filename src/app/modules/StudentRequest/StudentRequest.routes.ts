import express from 'express';
import { authenticate } from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { StudentRequestController } from './StudentRequest.controller';
import { StudentRequestValidation } from './StudentRequest.validation';

const router = express.Router();

router.post(
  '/',
  authenticate,
  validateRequest(StudentRequestValidation.createSchema),
  StudentRequestController.createStudentRequest
);

router.get('/', authenticate, StudentRequestController.getStudentRequestList);

router.get('/my-requests', authenticate, StudentRequestController.getMyStudentRequests);

router.get('/:id', authenticate, StudentRequestController.getStudentRequestById);

router.patch(
  '/:id',
  authenticate,
  validateRequest(StudentRequestValidation.updateSchema),
  StudentRequestController.updateStudentRequest
);

router.patch(
  '/status/:id',
  authenticate,
  validateRequest(StudentRequestValidation.updateStatusSchema),
  StudentRequestController.updateStudentRequestStatus
);

router.delete('/:id', authenticate, StudentRequestController.deleteStudentRequest);

export const studentRequestRoutes = router;

