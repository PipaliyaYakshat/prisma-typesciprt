import express from 'express';
import { authenticate } from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { ProfessionalRequestController } from './ProfessionalRequest.controller';
import { ProfessionalRequestValidation } from './ProfessionalRequest.validation';

const router = express.Router();

router.post(
  '/',
  authenticate,
  validateRequest(ProfessionalRequestValidation.createSchema),
  ProfessionalRequestController.createProfessionalRequest
);

router.get('/', authenticate, ProfessionalRequestController.getProfessionalRequestList);
router.get(
  '/my-requests',
  authenticate,
  ProfessionalRequestController.getMyProfessionalRequests
);
router.get('/:id', authenticate, ProfessionalRequestController.getProfessionalRequestById);

router.put(
  '/status/:id',
  authenticate,
  validateRequest(ProfessionalRequestValidation.updateStatusSchema),
  ProfessionalRequestController.updateProfessionalRequestStatus
);

router.delete('/:id', authenticate, ProfessionalRequestController.deleteProfessionalRequest);

export const professionalRequestRoutes = router;


