import express from 'express';
import { authenticate,authorizeRoles } from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { LevelController } from './Level.controller';
import { LevelValidation } from './Level.validation';
import { UserRole } from "@prisma/client";

const router = express.Router();

router.post(
  '/',
  authenticate,
  authorizeRoles(UserRole.SHOP, UserRole.SCHOOL),
  validateRequest(LevelValidation.createSchema),
  LevelController.createLevel
);

router.get('/', authenticate, LevelController.getLevelList);

router.get('/:id', authenticate, LevelController.getLevelById);

router.put(
  '/:id',
  authenticate,
  validateRequest(LevelValidation.updateSchema),
  LevelController.updateLevel
);

router.delete('/:id', authenticate, LevelController.deleteLevel);

export const levelRoutes = router;