import express from 'express';
import { authenticate } from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { ResumeController } from './Resume.controller';
import { ResumeValidation } from './Resume.validation';
import { fileUploader } from '../../../helpars/fileUploader';

const router = express.Router();
router.post(
  '/',
  authenticate,
  fileUploader.uploadFile,
  async (req, res, next) => {
    try {
      const file = (req as any).file as Express.Multer.File | undefined;
      if (file) {
        const uploaded = await fileUploader.uploadToCloudinary(file);
        (req as any).body = { ...req.body, pdf: uploaded.Location };
      }
      return next();
    } catch (err) {
      return next(err);
    }
  },
  validateRequest(ResumeValidation.createSchema),
  ResumeController.createResume
);

router.get('/', authenticate, ResumeController.getResumeList);

router.get('/my', authenticate, ResumeController.getMyResume);

router.get('/user/:userId', authenticate, ResumeController.getResumeByUserId);

router.get('/:id', authenticate, ResumeController.getResumeById);

router.put(
  '/:id',
  authenticate,
  fileUploader.uploadFile,
  async (req, res, next) => {
    try {
      const file = (req as any).file as Express.Multer.File | undefined;
      if (file) {
        const uploaded = await fileUploader.uploadToCloudinary(file);
        (req as any).body = { ...req.body, pdf: uploaded.Location };
      }
      return next();
    } catch (err) {
      return next(err);
    }
  },
  validateRequest(ResumeValidation.updateSchema),
  ResumeController.updateResume
);

router.delete('/:id', authenticate, ResumeController.deleteResume);



export const resumeRoutes = router;


