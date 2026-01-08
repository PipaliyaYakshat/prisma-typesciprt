import express from 'express';
import { authenticate } from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { RisingStarController } from './RisingStar.controller';
import { RisingStarValidation } from './RisingStar.validation';

const router = express.Router();

router.post(
  '/',
  authenticate,
  validateRequest(RisingStarValidation.createSchema),
  RisingStarController.createRisingStar
);

router.get('/', authenticate, RisingStarController.getAllRisingStars);

router.get('/:id', authenticate, RisingStarController.getRisingStarById);

router.put(
  '/:id',
  authenticate,
  validateRequest(RisingStarValidation.updateSchema),
  RisingStarController.updateRisingStar
);

router.delete('/:id', authenticate, RisingStarController.deleteRisingStar);

export const risingStarRoutes = router;

