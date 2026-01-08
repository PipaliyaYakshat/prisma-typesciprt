import express from 'express';
import { authenticate } from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { GalleryController } from './Gallery.controller';
import { GalleryValidation } from './Gallery.validation';
import { fileUploader } from '../../../helpars/fileUploader';

const router = express.Router();

router.post(
  '/',
  authenticate,
  fileUploader.uploadSingle,
  async (req, res, next) => {
    try {
      const file = (req as any).file as Express.Multer.File | undefined;
      if (file) {
        const uploaded = await fileUploader.uploadToCloudinary(file);
        (req as any).body = { ...req.body, image: uploaded.Location };
      }
      return next();
    } catch (err) {
      return next(err);
    }
  },
  validateRequest(GalleryValidation.createSchema),
  GalleryController.createGallery
);

router.get('/', authenticate, GalleryController.getAllGalleries);

router.get('/my', authenticate, GalleryController.getMyGalleries);

router.get('/user/:userId', authenticate, GalleryController.getAllGalleriesByUserId);

router.get('/:id', authenticate, GalleryController.getGalleryById);

router.put(
  '/:id',
  authenticate,
  fileUploader.uploadSingle,
  async (req, res, next) => {
    try {
      const file = (req as any).file as Express.Multer.File | undefined;
      if (file) {
        const uploaded = await fileUploader.uploadToCloudinary(file);
        (req as any).body = { ...req.body, image: uploaded.Location };
      }
      return next();
    } catch (err) {
      return next(err);
    }
  },
  validateRequest(GalleryValidation.updateSchema),
  GalleryController.updateGallery
);

router.delete('/:id', authenticate, GalleryController.deleteGallery);

export const galleryRoutes = router;

